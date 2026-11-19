import type { IconName } from "../components/Icon";

export type Tone =
  | "green"
  | "orange"
  | "brown"
  | "blue"
  | "teal"
  | "amber"
  | "clay"
  | "sand";

export type BusinessTypeId =
  | "fish"
  | "vegetables"
  | "food"
  | "shop"
  | "cleaning"
  | "tailoring"
  | "charging"
  | "other";

export const businessTypes: { id: BusinessTypeId; icon: IconName; tone: Tone }[] = [
  { id: "fish", icon: "fish", tone: "blue" },
  { id: "vegetables", icon: "carrot", tone: "green" },
  { id: "food", icon: "pot", tone: "orange" },
  { id: "shop", icon: "shop", tone: "brown" },
  { id: "cleaning", icon: "sparkles", tone: "teal" },
  { id: "tailoring", icon: "scissors", tone: "clay" },
  { id: "charging", icon: "battery", tone: "amber" },
  { id: "other", icon: "bulb", tone: "sand" },
];

export type CostCategoryId =
  | "stock"
  | "transport"
  | "rent"
  | "water"
  | "energy"
  | "phone"
  | "food"
  | "workers"
  | "tools"
  | "other";

export type IncomeCategoryId = "sale" | "otherIn";

export type CategoryId = CostCategoryId | IncomeCategoryId;

export const costCategories: { id: CostCategoryId; icon: IconName; tone: Tone }[] = [
  { id: "stock", icon: "box", tone: "orange" },
  { id: "transport", icon: "truck", tone: "blue" },
  { id: "rent", icon: "home", tone: "brown" },
  { id: "water", icon: "water", tone: "teal" },
  { id: "energy", icon: "bolt", tone: "amber" },
  { id: "phone", icon: "device", tone: "blue" },
  { id: "food", icon: "food", tone: "clay" },
  { id: "workers", icon: "people", tone: "green" },
  { id: "tools", icon: "wrench", tone: "brown" },
  { id: "other", icon: "dots", tone: "sand" },
];

export const incomeCategories: { id: IncomeCategoryId; icon: IconName; tone: Tone }[] = [
  { id: "sale", icon: "coins", tone: "green" },
  { id: "otherIn", icon: "dots", tone: "sand" },
];

export const allCategories = [...costCategories, ...incomeCategories];

export function categoryInfo(id: string) {
  return allCategories.find((item) => item.id === id) ?? costCategories[costCategories.length - 1];
}

export function businessTypeInfo(id?: string) {
  return businessTypes.find((item) => item.id === id) ?? businessTypes[businessTypes.length - 1];
}

/** Quick-add "banknotes" for amount entry. */
export const quickAmounts: { value: number; tone: Tone }[] = [
  { value: 50, tone: "teal" },
  { value: 100, tone: "clay" },
  { value: 200, tone: "blue" },
  { value: 500, tone: "orange" },
  { value: 1000, tone: "brown" },
];
