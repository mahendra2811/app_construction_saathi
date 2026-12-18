/**
 * Field + output BUILDERS for the registry.
 *
 * ~90 calculators × ~5 fields each is ~450 field literals. Written out longhand they
 * drift: one forgets `min: 0`, another defaults feet where its neighbour defaults
 * metres, a third spells the wastage label differently. These builders make the
 * common shapes one call, so the registry files read as the FORMULAS they are and
 * a reviewer can see the arithmetic instead of the boilerplate.
 */
import { CONCRETE_GRADES, MORTAR_RATIOS } from "../constants";
import type { CalcField, CalcOption, CalcOutput, OutputGroup, Values } from "../types";

type FieldExtra = Partial<Omit<CalcField, "key" | "labelEn" | "labelHi" | "type">>;

/** A length input. Feet by default — that is what gets called out on an Indian site. */
export const dim = (key: string, en: string, hi: string, extra: FieldExtra = {}): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "number",
  unit: "length",
  defaultUnit: "ft",
  min: 0,
  ...extra,
});

/** A small length input (thickness, cover, spacing) — millimetres by default. */
export const thick = (key: string, en: string, hi: string, extra: FieldExtra = {}): CalcField =>
  dim(key, en, hi, { defaultUnit: "mm", ...extra });

export const areaField = (
  key: string,
  en: string,
  hi: string,
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "number",
  unit: "area",
  defaultUnit: "sqft",
  min: 0,
  ...extra,
});

export const volField = (
  key: string,
  en: string,
  hi: string,
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "number",
  unit: "volume",
  defaultUnit: "m3",
  min: 0,
  ...extra,
});

export const wtField = (
  key: string,
  en: string,
  hi: string,
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "number",
  unit: "weight",
  defaultUnit: "kg",
  min: 0,
  ...extra,
});

/** A plain number with no unit group (counts, days, percentages, rates). */
export const numField = (
  key: string,
  en: string,
  hi: string,
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "number",
  min: 0,
  ...extra,
});

export const count = (
  key: string,
  en: string,
  hi: string,
  def = 1,
  extra: FieldExtra = {},
): CalcField =>
  numField(key, en, hi, { default: def, min: 0, suffixEn: "nos", suffixHi: "नग", ...extra });

export const pct = (
  key: string,
  en: string,
  hi: string,
  def: number,
  extra: FieldExtra = {},
): CalcField =>
  numField(key, en, hi, { default: def, min: 0, max: 100, suffixEn: "%", suffixHi: "%", ...extra });

export const rate = (key: string, en: string, hi: string, extra: FieldExtra = {}): CalcField =>
  numField(key, en, hi, { suffixEn: "₹", suffixHi: "₹", ...extra });

export const days = (
  key: string,
  en: string,
  hi: string,
  def: number,
  extra: FieldExtra = {},
): CalcField =>
  numField(key, en, hi, { default: def, suffixEn: "days", suffixHi: "दिन", ...extra });

export const select = (
  key: string,
  en: string,
  hi: string,
  options: CalcOption[],
  def?: string,
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "select",
  options,
  default: def ?? options[0]?.value,
  ...extra,
});

export const toggle = (
  key: string,
  en: string,
  hi: string,
  def: "yes" | "no" = "no",
  extra: FieldExtra = {},
): CalcField => ({
  key,
  labelEn: en,
  labelHi: hi,
  type: "toggle",
  default: def,
  ...extra,
});

/** The wastage % input every quantity calculator carries. Default differs by trade. */
export const wastage = (def: number): CalcField => pct("wastage", "Wastage", "बर्बादी", def);

export const gradeField = (def = "M20"): CalcField =>
  select("grade", "Concrete grade", "कंक्रीट ग्रेड", CONCRETE_GRADES.map(toOption), def);

export const mortarField = (def = "1:6"): CalcField =>
  select("ratio", "Mortar ratio", "मसाला अनुपात", MORTAR_RATIOS.map(toOption), def);

export function toOption(o: { value: string; labelEn: string; labelHi: string }): CalcOption {
  return { value: o.value, labelEn: o.labelEn, labelHi: o.labelHi };
}

export function opts(...rows: [string, string, string][]): CalcOption[] {
  return rows.map(([value, labelEn, labelHi]) => ({ value, labelEn, labelHi }));
}

/* ---------------------------------------------------------------- outputs -- */

type OutExtra = Partial<Omit<CalcOutput, "key" | "labelEn" | "labelHi">>;

export const out = (key: string, en: string, hi: string, extra: OutExtra = {}): CalcOutput => ({
  key,
  labelEn: en,
  labelHi: hi,
  format: "number",
  precision: 2,
  group: "material",
  ...extra,
});

/** The ONE big number the user came for. Exactly one per calculator. */
export const primaryOut = (key: string, en: string, hi: string, extra: OutExtra = {}): CalcOutput =>
  out(key, en, hi, { emphasis: "primary", group: "main", ...extra });

/** A whole-number count. `compute` has already ceiled it — this only formats. */
export const intOut = (key: string, en: string, hi: string, extra: OutExtra = {}): CalcOutput =>
  out(key, en, hi, { format: "integer", precision: 0, ...extra });

/** A ₹ figure. Hidden automatically when the user typed no rate. */
export const moneyOut = (key: string, en: string, hi: string, extra: OutExtra = {}): CalcOutput =>
  out(key, en, hi, {
    format: "currency",
    precision: 0,
    group: "cost" as OutputGroup,
    showIf: (_v: Values, o: Record<string, number>) => (o[key] ?? 0) > 0,
    ...extra,
  });

/** Cement / sand / aggregate / water — the block `mixMaterials` produces. */
export function mixOutputs(): CalcOutput[] {
  return [
    intOut("cementBags", "Cement", "सीमेंट", { unitEn: "bags", unitHi: "बोरी" }),
    intOut("cementKg", "Cement weight", "सीमेंट वज़न", { unitEn: "kg", unitHi: "किलो" }),
    out("sandM3", "Sand", "रेत", { unitEn: "m³", unitHi: "घन मीटर" }),
    out("sandCft", "Sand", "रेत", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
    out("sandBrass", "Sand", "रेत", { unitEn: "brass", unitHi: "ब्रास" }),
    out("aggM3", "Aggregate", "गिट्टी", { unitEn: "m³", unitHi: "घन मीटर" }),
    out("aggCft", "Aggregate", "गिट्टी", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
    out("aggBrass", "Aggregate", "गिट्टी", { unitEn: "brass", unitHi: "ब्रास" }),
    out("waterL", "Water", "पानी", { unitEn: "litre", unitHi: "लीटर", precision: 0 }),
  ];
}

/** Cement + sand only — mortar, plaster, pointing. */
export function mortarOutputs(): CalcOutput[] {
  return [
    intOut("cementBags", "Cement", "सीमेंट", { unitEn: "bags", unitHi: "बोरी" }),
    out("sandM3", "Sand", "रेत", { unitEn: "m³", unitHi: "घन मीटर" }),
    out("sandCft", "Sand", "रेत", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
    out("sandBrass", "Sand", "रेत", { unitEn: "brass", unitHi: "ब्रास" }),
  ];
}

/** A volume, reported in all three units a contractor thinks in. */
export function volumeOutputs(
  prefix: string,
  en: string,
  hi: string,
  primary = true,
): CalcOutput[] {
  const first = primary ? primaryOut : out;
  return [
    first(`${prefix}M3`, en, hi, { unitEn: "m³", unitHi: "घन मीटर", precision: 3 }),
    out(`${prefix}Cft`, en, hi, { unitEn: "cft", unitHi: "घन फुट", precision: 1, group: "main" }),
    out(`${prefix}Brass`, en, hi, { unitEn: "brass", unitHi: "ब्रास", group: "main" }),
  ];
}
