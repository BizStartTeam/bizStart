import type { Entry, Scenario } from "./db";

/** Same default as `Business.trading_days_per_month` on the backend. */
export const TRADING_DAYS_PER_MONTH = 25;
/** Only the last 30 days of entries count as "how my business is doing now". */
const WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export const limits = {
  salesChange: { min: -100, max: 100 },
  costChange: { min: -100, max: 100 },
  savings: { min: 0, max: 100 },
  step: 5,
} as const;

export type Money = { revenue: number; costs: number; profit: number };
/** `days` = how many different days have AT LEAST one entry. */
export type Baseline = Money & { days: number };
export type Projection = Money & { savings: number };
export type ScenarioSettings = Pick<Scenario, "salesChange" | "costChange" | "savings">;
export type Verdict = "loss" | "worse" | "same" | "better";

function dayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/**
 * Average trading day of the last 30 days, scaled to a month.
 * Returns null when there are no entries yet (nothing to plan from).
 */
export function monthlyBaseline(entries: Entry[], now = Date.now()): Baseline | null {
  const since = now - WINDOW_MS;
  const days = new Set<string>();
  let income = 0;
  let expense = 0;
  for (const entry of entries) {
    if (entry.createdAt < since) continue;
    const amount = Number(entry.amount) || 0;
    if (entry.kind === "in") income += amount;
    else expense += amount;
    days.add(dayKey(entry.createdAt));
  }
  if (days.size === 0) return null;
  const revenue = Math.round((income / days.size) * TRADING_DAYS_PER_MONTH);
  const costs = Math.round((expense / days.size) * TRADING_DAYS_PER_MONTH);
  return { revenue, costs, profit: revenue - costs, days: days.size };
}

function change(value: number, percent: number): number {
  return Math.round((value * (100 + percent)) / 100);
}

export function project(base: Money, settings: ScenarioSettings): Projection {
  const revenue = change(base.revenue, settings.salesChange);
  const costs = change(base.costs, settings.costChange);
  const profit = revenue - costs;
  const savings = Math.round((Math.max(profit, 0) * settings.savings) / 100);
  return { revenue, costs, profit, savings };
}

/** How a projected monthly profit compares with the profit now. */
export function verdict(profit: number, now: number): Verdict {
  if (profit < 0) return "loss";
  if (profit < now) return "worse";
  if (profit > now) return "better";
  return "same";
}

/** "+20%", "−20%" (real minus sign), "0%". */
export function signed(value: number): string {
  if (value === 0) return "0%";
  return `${value > 0 ? "+" : "−"}${Math.abs(value)}%`;
}

export function newestFirst(a: { updatedAt: number }, b: { updatedAt: number }): number {
  return b.updatedAt - a.updatedAt;
}

/** UUID v4. `crypto.randomUUID` only exists on https/localhost, so fall back. */
export function newScenarioId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}