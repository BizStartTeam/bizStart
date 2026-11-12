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
class BizStartDatabase extends Dexie {
  budgets!: Table<Budget, string>;
  entries!: Table<Entry, string>;
  constructor() {
    super("bizstart-ui");
    this.version(1).stores({ budgets: "id, updatedAt" });
    this.version(2).stores({
      budgets: "id, updatedAt",
      entries: "id, createdAt",
    });
  }
}
export const db = new BizStartDatabase();
