import Dexie, { type Table } from "dexie";

export type BudgetItem = {
  id: string;
  name: string;
  unitPrice: string;
  quantity: string;
  unit: string;
};
export type Budget = {
  id: string;
  name: string;
  /** Business type id from the catalog (fish, food…). */
  kind?: string;
  available: string;
  currency: "KES";
  items: BudgetItem[];
  updatedAt: number;
  /** Deleted on this device; kept until the server confirms the delete. */
  deleted?: boolean;
};
/** One money movement of an existing business. */
export type Entry = {
  id: string;
  kind: "in" | "out";
  category: string;
  /** Decimal string in KES, e.g. "120.50". */
  amount: string;
  note: string;
  createdAt: number;
};
/** A "what if?" for the running business, e.g. sales drop by 20%. */
export type Scenario = {
  id: string;
  /** Server business it belongs to (the newest budget). Empty until one exists. */
  budgetId?: string;
  name: string;
  /** Whole percent, -100…100. */
  salesChange: number;
  /** Whole percent, -100…100. */
  costChange: number;
  /** Share of the monthly profit put aside, 0…100. */
  savings: number;
  updatedAt: number;
  /** Deleted on this device; kept until the server confirms the delete. */
  deleted?: boolean;
};
class BizStartDatabase extends Dexie {
  budgets!: Table<Budget, string>;
  entries!: Table<Entry, string>;
  scenarios!: Table<Scenario, string>;
  constructor() {
    super("bizstart-ui");
    this.version(1).stores({ budgets: "id, updatedAt" });
    this.version(2).stores({
      budgets: "id, updatedAt",
      entries: "id, createdAt",
    });
    this.version(3).stores({
      budgets: "id, updatedAt",
      entries: "id, createdAt",
      scenarios: "id, updatedAt",
    });
  }
}
export const db = new BizStartDatabase();
