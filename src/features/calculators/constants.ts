/**
 * The standing constants every registry file shares — densities, the cement bag, the
 * dry/wet factors. One place, so "what did we assume for the dry volume factor" has
 * exactly one answer and the "कैसे निकाला?" disclosure can quote it.
 */
import type { CalcCategory } from "./types";

export const CONST = {
  CEMENT_BAG_KG: 50,
  /** A 50 kg bag ≈ 1.226 cft. Every "bags" output divides by this. */
  CEMENT_BAG_M3: 0.0347,
  CEMENT_DENSITY: 1440,
  SAND_DENSITY: 1600,
  AGG_DENSITY: 1500,
  STEEL_DENSITY: 7850,
  /** ~0.5 water/cement ratio. */
  WATER_PER_BAG_L: 25,
  /** Concrete: wet → dry volume. */
  DRY_WET_FACTOR: 1.54,
  /** Mortar + plaster: wet → dry volume. */
  DRY_WET_MORTAR: 1.33,
  /** Standard Indian brick WITHOUT mortar (m). */
  BRICK_STD: { l: 0.19, w: 0.09, h: 0.09 },
  /** …and its nominal size WITH a 10 mm mortar joint. */
  BRICK_NOM: { l: 0.2, w: 0.1, h: 0.1 },
  BRICKS_PER_M3: 500,
  /** 1 brass = 100 cft = 2.83168 m³. */
  BRASS_M3: 2.83168,
  CFT_M3: 0.0283168,
  SQFT_M2: 0.092903,
} as const;

/**
 * Rounding for COUNTABLE quantities, with a floating-point guard.
 *
 * `Math.ceil(100 * 1.1 / 10)` is 12, not 11: 100 × 1.1 is 110.00000000000001 in binary
 * floating point, and a bare ceil turns that last bit into a whole extra roll of
 * membrane. Every count in the registry goes through these, so a 1e-9 sliver can never
 * become an extra bag, tile, sheet or truck trip.
 */
export const ceilQty = (x: number) => Math.ceil(x - 1e-9);
export const floorQty = (x: number) => Math.floor(x + 1e-9);

/** m³ → cft. */
export const toCft = (m3: number) => m3 / CONST.CFT_M3;
/** m³ → brass. */
export const toBrass = (m3: number) => m3 / CONST.BRASS_M3;
/** m² → sqft. */
export const toSqft = (m2: number) => m2 / CONST.SQFT_M2;
/** m³ of cement → 50 kg bags, ALWAYS rounded up (you cannot buy 0.4 of a bag). */
export const toBags = (m3: number) => ceilQty(m3 / CONST.CEMENT_BAG_M3);

/** Material densities in kg/m³ — shared by `material-weight` and every trips/tonnage output. */
export const MATERIAL_DENSITY: {
  key: string;
  labelEn: string;
  labelHi: string;
  density: number;
}[] = [
  { key: "cement", labelEn: "Cement", labelHi: "सीमेंट", density: 1440 },
  { key: "sand_dry", labelEn: "Sand (dry)", labelHi: "रेत (सूखी)", density: 1600 },
  { key: "sand_wet", labelEn: "Sand (wet)", labelHi: "रेत (गीली)", density: 1760 },
  { key: "agg20", labelEn: "Aggregate 20 mm", labelHi: "गिट्टी 20 मिमी", density: 1500 },
  { key: "agg10", labelEn: "Aggregate 10 mm", labelHi: "गिट्टी 10 मिमी", density: 1550 },
  { key: "brick", labelEn: "Brick", labelHi: "ईंट", density: 1900 },
  { key: "rcc", labelEn: "RCC", labelHi: "आर.सी.सी.", density: 2500 },
  { key: "pcc", labelEn: "PCC", labelHi: "पी.सी.सी.", density: 2400 },
  { key: "steel", labelEn: "Steel", labelHi: "सरिया", density: 7850 },
  { key: "water", labelEn: "Water", labelHi: "पानी", density: 1000 },
  { key: "bitumen", labelEn: "Bitumen", labelHi: "डामर", density: 1040 },
  { key: "aac", labelEn: "AAC block", labelHi: "AAC ब्लॉक", density: 600 },
  { key: "red_mud", labelEn: "Red mud / murram", labelHi: "मुरम", density: 1800 },
  { key: "gsb", labelEn: "GSB", labelHi: "जी.एस.बी.", density: 2100 },
  { key: "wmm", labelEn: "WMM", labelHi: "डब्ल्यू.एम.एम.", density: 2200 },
  { key: "soil", labelEn: "Soil (loose)", labelHi: "मिट्टी (ढीली)", density: 1400 },
  { key: "stone", labelEn: "Stone / boulder", labelHi: "पत्थर", density: 2600 },
  { key: "marble", labelEn: "Marble", labelHi: "मार्बल", density: 2700 },
];

export const MATERIAL_OPTIONS = MATERIAL_DENSITY.map((m) => ({
  value: m.key,
  labelEn: m.labelEn,
  labelHi: m.labelHi,
}));

export const densityOf = (key: string) =>
  MATERIAL_DENSITY.find((m) => m.key === key)?.density ?? CONST.SAND_DENSITY;

/**
 * Nominal-mix ratios per IS 456. M30 and above are DESIGN mixes — the registry says so
 * in the note rather than pretending a nominal ratio exists for them.
 */
export const CONCRETE_GRADES: {
  value: string;
  labelEn: string;
  labelHi: string;
  c: number;
  s: number;
  a: number;
}[] = [
  { value: "M5", labelEn: "M5 — 1:5:10", labelHi: "M5 — 1:5:10", c: 1, s: 5, a: 10 },
  { value: "M7.5", labelEn: "M7.5 — 1:4:8", labelHi: "M7.5 — 1:4:8", c: 1, s: 4, a: 8 },
  { value: "M10", labelEn: "M10 — 1:3:6", labelHi: "M10 — 1:3:6", c: 1, s: 3, a: 6 },
  { value: "M15", labelEn: "M15 — 1:2:4", labelHi: "M15 — 1:2:4", c: 1, s: 2, a: 4 },
  { value: "M20", labelEn: "M20 — 1:1.5:3", labelHi: "M20 — 1:1.5:3", c: 1, s: 1.5, a: 3 },
  { value: "M25", labelEn: "M25 — 1:1:2", labelHi: "M25 — 1:1:2", c: 1, s: 1, a: 2 },
  { value: "M30", labelEn: "M30+ — design mix", labelHi: "M30+ — डिज़ाइन मिक्स", c: 1, s: 1, a: 2 },
];

export const gradeOf = (value: string) =>
  CONCRETE_GRADES.find((g) => g.value === value) ?? CONCRETE_GRADES[4]!;

/** Mortar ratios (cement:sand) for masonry / plaster / pointing. */
export const MORTAR_RATIOS = [
  { value: "1:3", labelEn: "1:3", labelHi: "1:3", c: 1, s: 3 },
  { value: "1:4", labelEn: "1:4", labelHi: "1:4", c: 1, s: 4 },
  { value: "1:5", labelEn: "1:5", labelHi: "1:5", c: 1, s: 5 },
  { value: "1:6", labelEn: "1:6", labelHi: "1:6", c: 1, s: 6 },
  { value: "1:8", labelEn: "1:8", labelHi: "1:8", c: 1, s: 8 },
];

export const mortarOf = (value: string) =>
  MORTAR_RATIOS.find((r) => r.value === value) ?? MORTAR_RATIOS[3]!;

/**
 * Split a dry volume by a cement:sand:aggregate ratio and return the standard
 * material block every concrete/mortar calculator emits. Written once because
 * eleven calculators need exactly this and eleven copies would drift.
 */
export function mixMaterials(dryM3: number, c: number, s: number, a: number) {
  const sum = c + s + a;
  const cementM3 = sum === 0 ? 0 : (dryM3 * c) / sum;
  const sandM3 = sum === 0 ? 0 : (dryM3 * s) / sum;
  const aggM3 = sum === 0 ? 0 : (dryM3 * a) / sum;
  const bags = toBags(cementM3);
  return {
    cementM3,
    cementBags: bags,
    cementKg: bags * CONST.CEMENT_BAG_KG,
    sandM3,
    sandCft: toCft(sandM3),
    sandBrass: toBrass(sandM3),
    aggM3,
    aggCft: toCft(aggM3),
    aggBrass: toBrass(aggM3),
    waterL: bags * CONST.WATER_PER_BAG_L,
  };
}

export const CATEGORY_LABELS: Record<CalcCategory, { en: string; hi: string }> = {
  concrete: { en: "Concrete & RCC", hi: "कंक्रीट / RCC" },
  steel: { en: "Steel", hi: "सरिया" },
  masonry: { en: "Masonry & Plaster", hi: "चिनाई / प्लास्टर" },
  finishes: { en: "Finishes", hi: "फिनिशिंग" },
  earthwork: { en: "Earthwork", hi: "मिट्टी का काम" },
  roads: { en: "Roads", hi: "सड़क" },
  water: { en: "Water & Plumbing", hi: "पानी / प्लंबिंग" },
  roof: { en: "Roof & Structure", hi: "छत / ढांचा" },
  cost: { en: "Cost & BOQ", hi: "खर्चा / BOQ" },
  fleet: { en: "Fleet & Fuel", hi: "गाड़ी / फ्यूल" },
  labour: { en: "Labour & Wages", hi: "मज़दूरी" },
  convert: { en: "Converters", hi: "कन्वर्टर" },
  mep: { en: "MEP & Speciality", hi: "MEP / अन्य" },
};
