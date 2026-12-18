import type { CalcCategory, CalcRole, Calculator } from "./types";
import { ALL_CALCULATORS } from "./registry";

const ALL: CalcCategory[] = [
  "concrete",
  "steel",
  "masonry",
  "finishes",
  "earthwork",
  "roads",
  "water",
  "roof",
  "cost",
  "fleet",
  "labour",
  "convert",
  "mep",
];
const QUANTITY: CalcCategory[] = [
  "concrete",
  "steel",
  "masonry",
  "finishes",
  "earthwork",
  "roof",
  "convert",
];
export const ROLE_CATEGORIES: Record<CalcRole, CalcCategory[]> = {
  OWNER: ALL,
  SITE_MANAGER: ALL,
  SUPERVISOR: QUANTITY,
  ACCOUNTANT: ["cost", "labour", "convert"],
  DRIVER: ["fleet", "convert"],
  WORKER: ["convert"],
};
export function categoriesFor(role: CalcRole): CalcCategory[] {
  const categories = ROLE_CATEGORIES[role] ?? ["convert"];
  return role === "OWNER"
    ? ["cost", ...categories.filter((category) => category !== "cost")]
    : categories;
}
export function visibleCalculators(role: CalcRole): Calculator[] {
  const order = categoriesFor(role);
  return ALL_CALCULATORS.filter(
    (calc) => order.includes(calc.category) && (!calc.roles || calc.roles.includes(role)),
  ).sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}
