/**
 * Maps the local `Budget` (Dexie) to Django's `Business` resource
 * (BusinessViewSet at /api/businesses/) and back.
 *
 * Backend stores money as whole KES and quantity as integers, so values are
 * rounded on the way up. The local copy in Dexie keeps the exact decimals and
 * the item `unit`, which the backend does not have.
 */
import { api, ApiError } from "./api";
import { db, type Budget, type BudgetItem } from "./db";

export type ApiStartupItem = {
  id: string;
  name: string;
  unit_price: number;
  quantity: number;
};
export type ApiBusiness = {
  id: string;
  owner?: number;
  name: string;
  category: string;
  customers: string;
  trading_days_per_month: number;
  currency: string;
  starting_capital: number;
  startup_items: ApiStartupItem[];
  startup_total?: number;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
};

function wholeKes(value: string): number {
  return Math.max(0, Math.round(Number(value) || 0));
}

export function budgetToApi(budget: Budget): Omit<ApiBusiness, "customers" | "trading_days_per_month"> {
  return {
    id: budget.id,
    name: budget.name,
    category: budget.kind ?? "other",
    currency: budget.currency,
    starting_capital: wholeKes(budget.available),
    startup_items: budget.items.map((item) => ({
      id: item.id,
      name: item.name,
      unit_price: wholeKes(item.unitPrice),
      quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
    })),
  };
}

/** `local` (if any) supplies fields the backend doesn't store, e.g. `unit`. */
export function apiToBudget(business: ApiBusiness, local?: Budget): Budget {
  const localItems = new Map(local?.items.map((item) => [item.id, item]));
  return {
    id: business.id,
    name: business.name,
    kind: business.category,
    available: String(business.starting_capital),
    currency: "KES",
    items: business.startup_items.map(
      (item): BudgetItem => ({
        id: item.id,
        name: item.name,
        unitPrice: String(item.unit_price),
        quantity: String(item.quantity),
        unit: localItems.get(item.id)?.unit ?? "",
      }),
    ),
    updatedAt: business.updated_at ? Date.parse(business.updated_at) : Date.now(),
  };
}

export function fetchBusinesses(): Promise<ApiBusiness[]> {
  return api<ApiBusiness[]>("/businesses/");
}

/** Create-or-update: PUT to the known id, fall back to POST if the server doesn't have it yet. */
export async function pushBusiness(budget: Budget): Promise<ApiBusiness> {
  const body = budgetToApi(budget);
  try {
    return await api<ApiBusiness>(`/businesses/${budget.id}/`, { method: "PUT", body });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return api<ApiBusiness>("/businesses/", { method: "POST", body });
    }
    throw error;
  }
}

/** Marks a local budget as matching the server version it was just saved as. */
export function stamp(budget: Budget, saved: ApiBusiness): Budget {
  return saved.updated_at
    ? { ...budget, updatedAt: Date.parse(saved.updated_at) }
    : budget;
}

export async function removeBusiness(id: string): Promise<void> {
  try {
    await api<void>(`/businesses/${id}/`, { method: "DELETE" });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
}

/**
 * Two-way sync: server rows win when newer, local-only budgets are uploaded.
 * Budgets deleted while offline (`deleted` tombstones) are deleted on the server first.
 * Returns the merged list (newest first) to store locally.
 */
export async function syncBudgets(local: Budget[]): Promise<Budget[]> {
  for (const gone of local.filter((budget) => budget.deleted)) {
    await removeBusiness(gone.id);
    await db.budgets.delete(gone.id);
  }
  const live = local.filter((budget) => !budget.deleted);
  const remote = await fetchBusinesses();
  const localById = new Map(live.map((budget) => [budget.id, budget]));
  const merged: Budget[] = [];
  for (const business of remote) {
    const mine = localById.get(business.id);
    localById.delete(business.id);
    const serverTime = business.updated_at ? Date.parse(business.updated_at) : 0;
    if (mine && mine.updatedAt === serverTime) {
      merged.push(mine); // already in sync – keep exact local decimals/units
    } else if (mine && mine.updatedAt > serverTime) {
      merged.push(stamp(mine, await pushBusiness(mine)));
    } else {
      merged.push(apiToBudget(business, mine));
    }
  }
  for (const mine of localById.values()) {
    merged.push(stamp(mine, await pushBusiness(mine)));
  }
  return merged.sort((a, b) => b.updatedAt - a.updatedAt);
}
