/**
 * The calculator ENGINE's type vocabulary (AI Calculators, 2026-08-25).
 *
 * THE ONE ARCHITECTURAL DECISION
 * There is no screen per calculator. There is ONE declarative registry (`registry/*.ts`)
 * and ONE generic renderer (`screens/calculators/`). Adding calculator #91 is a data
 * entry plus a `compute` function plus a unit test — never a new page, never a route,
 * never a nav change.
 *
 * WHY `compute` NEVER SEES A UNIT
 * A field that declares a `unit` group is converted to that group's BASE unit (metre,
 * m², m³, kg) before `compute` runs. So every formula in the registry is written once,
 * in SI, and a contractor typing feet — or brass, or bigha — gets the same arithmetic.
 * Getting this wrong is how quantity calculators quietly produce wrong bag counts.
 *
 * WHY ROUNDING LIVES IN `compute`, NOT IN THE FORMATTER
 * You cannot buy 0.4 of a cement bag, and a cost derived from 0.4 bags is wrong twice.
 * Countable outputs (bags, bricks, tiles, sheets, trips) are `Math.ceil`-ed INSIDE
 * `compute`, and anything priced off them is priced off the ceiled number. The display
 * layer only formats — it never rounds a quantity into existence.
 */
export type CalcRole = "OWNER" | "SITE_MANAGER" | "ACCOUNTANT" | "SUPERVISOR" | "DRIVER" | "WORKER";

/* ---------------------------------------------------------------- values -- */

/** One row of a `rows` field (BOQ lines, labour trades, appliance lists). */
export type RowValue = Record<string, number | string>;

/** Field key → value. Unit-bearing numbers are ALREADY in their group's base unit. */
export type Values = Record<string, number | string | RowValue[]>;

/** Read a numeric field. Missing / non-numeric reads as 0 so a half-filled form still computes. */
export function num(v: Values, key: string): number {
  const raw = v[key];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
}

/** Read a select/toggle field. */
export function str(v: Values, key: string, fallback = ""): string {
  const raw = v[key];
  return typeof raw === "string" ? raw : fallback;
}

/** Read a toggle field as a boolean ('yes' | 'no'). */
export function flag(v: Values, key: string): boolean {
  return str(v, key) === "yes";
}

/** Read a `rows` field. */
export function rows(v: Values, key: string): RowValue[] {
  const raw = v[key];
  return Array.isArray(raw) ? raw : [];
}

/** Sum a column across a `rows` field, multiplying the named factors together. */
export function rowSum(list: RowValue[], ...cols: string[]): number {
  return list.reduce((total, row) => {
    let product = 1;
    for (const c of cols) {
      const cell = row[c];
      product *= typeof cell === "number" && Number.isFinite(cell) ? cell : 0;
    }
    return total + product;
  }, 0);
}

/* --------------------------------------------------------------- settings -- */

/**
 * The handful of constants that are NOT universal — they differ by region or by
 * the contractor's own fleet, so hard-coding one value produces confidently wrong
 * numbers. Stored per user (localStorage) and editable from the page's Settings.
 *
 * `bighaSqft` is the important one: a bigha is 27,225 sqft in Rajasthan (pucca),
 * 12,000 in MP and 9,070 in Haryana. See `BIGHA_PRESETS` in units.ts.
 */
export interface CalcSettings {
  bighaSqft: number;
  trolleyCft: number;
  tipper6Cft: number;
  tipper10Cft: number;
}

export const DEFAULT_SETTINGS: CalcSettings = {
  bighaSqft: 27225,
  trolleyCft: 100,
  tipper6Cft: 400,
  tipper10Cft: 600,
};

/* ------------------------------------------------------------------ units -- */

export type UnitGroupKey = "length" | "area" | "volume" | "weight";

export interface UnitDef {
  key: string;
  labelEn: string;
  labelHi: string;
  /** Multiplier into the group's base unit. A function when the user configures it. */
  factor: number | ((s: CalcSettings) => number);
}

export interface UnitGroup {
  base: string;
  units: UnitDef[];
}

/* ------------------------------------------------------------------ field -- */

export type FieldType = "number" | "select" | "toggle" | "rows";

export interface CalcOption {
  value: string;
  labelEn: string;
  labelHi: string;
}

export interface RowColumn {
  key: string;
  labelEn: string;
  labelHi: string;
  type: "number" | "text" | "select";
  options?: CalcOption[];
  default?: number | string;
  /** Column width hint inside the row grid. */
  wide?: boolean;
}

export interface CalcField {
  key: string;
  labelEn: string;
  labelHi: string;
  type: FieldType;
  /** Enables the unit dropdown beside the input; the value reaches `compute` in base units. */
  unit?: UnitGroupKey;
  defaultUnit?: string;
  default?: number | string;
  options?: CalcOption[];
  min?: number;
  max?: number;
  helpEn?: string;
  helpHi?: string;
  /** Unit-less trailing hint ('%', '₹', 'nos', 'days'). */
  suffixEn?: string;
  suffixHi?: string;
  /** Render this field only when the rest of the form says it is relevant. */
  showIf?: (v: Values) => boolean;
  /** `rows` fields only. */
  columns?: RowColumn[];
}

/* ----------------------------------------------------------------- output -- */

/** Result grouping. The UI names these bilingually; the registry only picks one. */
export type OutputGroup = "main" | "material" | "cost" | "check";

export interface CalcOutput {
  key: string;
  labelEn: string;
  labelHi: string;
  /** Display unit text ('m³', 'bags' / 'बोरी'). Omit for a bare number. */
  unitEn?: string;
  unitHi?: string;
  format: "number" | "currency" | "integer";
  precision?: number;
  /** Exactly one output per calculator should be `primary` — the number they came for. */
  emphasis?: "primary" | "secondary";
  group?: OutputGroup;
  /** Hide a row that is meaningless for this input (e.g. cost when no rate was typed). */
  showIf?: (v: Values, out: Record<string, number>) => boolean;
}

/* ------------------------------------------------------------- calculator -- */

export const CALC_CATEGORIES = [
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
] as const;
export type CalcCategory = (typeof CALC_CATEGORIES)[number];

export interface Calculator {
  /** Stable id — also the URL segment and the history/favourite key. Never renumber. */
  id: string;
  category: CalcCategory;
  nameEn: string;
  nameHi: string;
  /** One-line "what is this for". */
  useEn?: string;
  useHi?: string;
  fields: CalcField[];
  compute: (v: Values, s: CalcSettings) => Record<string, number>;
  outputs: CalcOutput[];
  /** The "कैसे निकाला?" disclosure — plain math lines, language-neutral. */
  formula?: string[];
  /** Always-visible assumptions under the result. */
  notesEn?: string;
  notesHi?: string;
  /** Amber hint on an unusual-but-legal input. NEVER blocks the calculation. */
  warn?: (v: Values) => { en: string; hi: string } | null;
  /** Extra search terms — site words, transliterations, misspellings. */
  keywords?: string[];
  /** Narrow beyond the category's default role visibility (see `roles.ts`). */
  roles?: CalcRole[];
}
