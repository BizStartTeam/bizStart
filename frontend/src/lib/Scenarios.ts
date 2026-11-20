import { api, ApiError } from "./api";
import { db, type Scenario } from "./db";
import { limits, newestFirst } from "./scenarioMath";

export type ApiScenario = {
  id: string;
  business: string;
  name: string;
  sales_change_pct: number;
  cost_change_pct: number;
  savings_pct: number;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
};

type Attached = Scenario & { budgetId: string };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(Number(value) || 0)));
}

export function scenarioToApi(scenario: Attached) {
  return {
    id: scenario.id,
    business: scenario.budgetId,
    name: scenario.name.slice(0, 100),
    sales_change_pct: clamp(scenario.salesChange, limits.salesChange.min, limits.salesChange.max),
    cost_change_pct: clamp(scenario.costChange, limits.costChange.min, limits.costChange.max),
    savings_pct: clamp(scenario.savings, limits.savings.min, limits.savings.max),
  };
}

export function apiToScenario(row: ApiScenario): Scenario {
  return {
    id: row.id,
    budgetId: row.business,
    name: row.name,
    salesChange: row.sales_change_pct,
    costChange: row.cost_change_pct,
    savings: row.savings_pct,
    updatedAt: row.updated_at ? Date.parse(row.updated_at) : Date.now(),
  };
}

export function fetchScenarios(): Promise<ApiScenario[]> {
  return api<ApiScenario[]>("/scenarios/");
}

/** Create-or-update: PUT to the known id, fall back to POST if the server doesn't have it yet. */
export async function pushScenario(scenario: Attached): Promise<ApiScenario> {
  const body = scenarioToApi(scenario);
  try {
    return await api<ApiScenario>(`/scenarios/${scenario.id}/`, { method: "PUT", body });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return api<ApiScenario>("/scenarios/", { method: "POST", body });
    }
    throw error;
  }
}

/** Marks a local scenario as matching the server version it was just saved as. */
export function stampScenario(scenario: Scenario, saved: ApiScenario): Scenario {
  return saved.updated_at
    ? { ...scenario, updatedAt: Date.parse(saved.updated_at) }
    : scenario;
}

export async function removeScenario(id: string): Promise<void> {
  try {
    await api<void>(`/scenarios/${id}/`, { method: "DELETE" });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}

/**
 * Uploads one scenario. If its business is gone (or it never had one) it is
 * moved to `home`, the newest budget. Without a home it stays local.
 */
async function upload(
  scenario: Scenario,
  known: Set<string>,
  home: string | undefined,
): Promise<Scenario> {
  const attached = scenario.budgetId !== undefined && known.has(scenario.budgetId);
  const budgetId = attached ? scenario.budgetId : home;
  if (!budgetId) return scenario;
  const current =
    budgetId === scenario.budgetId ? scenario : { ...scenario, budgetId, updatedAt: Date.now() };
  return stampScenario(current, await pushScenario({ ...current, budgetId }));
}

/**
 * Two-way sync: server rows win when newer, local-only scenarios are uploaded.
 * `budgetIds` are the ids of the (already synced) budgets, newest first.
 * Returns the merged list (newest first) to store locally.
 */
export async function syncScenarios(local: Scenario[], budgetIds: string[]): Promise<Scenario[]> {
  // Deleted while offline: tell the server first, then forget the tombstone.
  for (const gone of local.filter((scenario) => scenario.deleted)) {
    await removeScenario(gone.id);
    await db.scenarios.delete(gone.id);
  }
  const live = local.filter((scenario) => !scenario.deleted);
  const known = new Set(budgetIds);
  const home = budgetIds[0];
  const remote = await fetchScenarios();
  const localById = new Map(live.map((scenario) => [scenario.id, scenario]));
  const merged: Scenario[] = [];
  for (const row of remote) {
    const mine = localById.get(row.id);
    localById.delete(row.id);
    const serverTime = row.updated_at ? Date.parse(row.updated_at) : 0;
    if (mine && mine.updatedAt === serverTime) {
      merged.push(mine); // already in sync
    } else if (mine && mine.updatedAt > serverTime) {
      merged.push(await upload(mine, known, home));
    } else {
      merged.push(apiToScenario(row));
    }
  }
  for (const mine of localById.values()) {
    merged.push(await upload(mine, known, home));
  }
  // Scenarios whose business was deleted move to the newest one.
  const result: Scenario[] = [];
  for (const scenario of merged) {
    const orphan = home !== undefined && !(scenario.budgetId && known.has(scenario.budgetId));
    result.push(orphan ? await upload(scenario, known, home) : scenario);
  }
  return result.sort(newestFirst);
}