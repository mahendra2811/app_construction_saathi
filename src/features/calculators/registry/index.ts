import type { Calculator, CalcCategory } from "../types";
import { CONVERT } from "./convert";
import { CONCRETE } from "./concrete";
import { STEEL } from "./steel";
import { MASONRY } from "./masonry";
import { FINISHES } from "./finishes";
import { EARTHWORK } from "./earthwork";
import { ROADS } from "./roads";
import { WATER } from "./water";
import { ROOF } from "./roof";
import { COST } from "./cost";
import { FLEET } from "./fleet";
import { LABOUR } from "./labour";
import { MEP } from "./mep";

export const ALL_CALCULATORS: Calculator[] = [
  ...CONVERT,
  ...CONCRETE,
  ...STEEL,
  ...MASONRY,
  ...FINISHES,
  ...EARTHWORK,
  ...ROADS,
  ...WATER,
  ...ROOF,
  ...COST,
  ...FLEET,
  ...LABOUR,
  ...MEP,
];
export const PHASE_1_IDS = [
  "steel-weight",
  "concrete-volume",
  "brickwork",
  "plaster",
  "flooring-tiles",
  "paint",
  "land-area-converter",
  "brass-cft-converter",
  "excavation",
  "water-tank",
  "construction-cost",
  "labour-cost",
  "truck-trips",
  "mileage",
  "material-weight",
] as const;
export function calculatorsIn(category: CalcCategory) {
  return ALL_CALCULATORS.filter((calc) => calc.category === category);
}
