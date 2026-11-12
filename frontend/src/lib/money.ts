import type { BudgetItem } from "./db";
import type { Language } from "./copy";

// Decimal strings become scaled integers before multiplication; amounts are cents.
function scaled(value: string, digits: number): number {
  const [whole = "0", fraction = ""] = value.split(".");
  return (
    Number(whole) * 10 ** digits +
    Number(fraction.padEnd(digits, "0").slice(0, digits))
  );
}
export function itemTotal(
  item: Pick<BudgetItem, "unitPrice" | "quantity">,
): number {
  return Math.round(
    (scaled(item.unitPrice, 2) * scaled(item.quantity, 3)) / 1000,
  );
}
export function totalBudget(items: BudgetItem[]): number {
  return items.reduce((total, item) => total + itemTotal(item), 0);
}
export function availableCents(value: string): number {
  return scaled(value, 2);
}
export function formatMoney(cents: number, language: Language): string {
  return `${new Intl.NumberFormat(language === "sw" ? "sw-KE" : language === "fr" ? "fr-FR" : "en-KE", { maximumFractionDigits: 2 }).format(cents / 100)} KES`;
}
