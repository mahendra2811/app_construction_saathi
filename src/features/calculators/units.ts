/**
 * Units — the part that decides whether an Indian contractor actually uses this.
 *
 * A generic calculator that only speaks metric is useless on a Jodhpur site: sand is
 * bought in BRASS, land is talked about in BIGHA and GAJ, cement comes in BAGS, and
 * dimensions are called out in FEET AND INCHES. So every dimension input carries a
 * unit dropdown, and this file is the only place a conversion factor is written down.
 *
 * ⚠️ BIGHA IS NOT A FIXED UNIT. It is 27,225 sqft in Rajasthan (pucca), 17,424 kaccha,
 * 12,000 in MP, 9,070 in Haryana/Punjab. Hard-coding one value silently produces wrong
 * land areas — which is the fastest possible way to lose a contractor's trust. It is
 * therefore a per-user SETTING (`CalcSettings.bighaSqft`), the chosen value is printed
 * under the input, and `BIGHA_PRESETS` below is the picker's list.
 */
import type { CalcSettings, UnitGroup, UnitGroupKey } from "./types";

const SQFT_M2 = 0.092903;
const CFT_M3 = 0.0283168;

/** 1 bigha in sqft, by region. The onboarding/settings picker renders this list. */
export const BIGHA_PRESETS: { key: string; labelEn: string; labelHi: string; sqft: number }[] = [
  { key: "raj_pucca", labelEn: "Rajasthan (pucca)", labelHi: "राजस्थान (पक्का)", sqft: 27225 },
  { key: "raj_kaccha", labelEn: "Rajasthan (kaccha)", labelHi: "राजस्थान (कच्चा)", sqft: 17424 },
  { key: "up", labelEn: "Uttar Pradesh", labelHi: "उत्तर प्रदेश", sqft: 27000 },
  { key: "bihar", labelEn: "Bihar", labelHi: "बिहार", sqft: 27220 },
  { key: "mp", labelEn: "Madhya Pradesh", labelHi: "मध्य प्रदेश", sqft: 12000 },
  { key: "wb", labelEn: "West Bengal", labelHi: "पश्चिम बंगाल", sqft: 14400 },
  { key: "gj", labelEn: "Gujarat", labelHi: "गुजरात", sqft: 17427 },
  { key: "hr", labelEn: "Haryana / Punjab", labelHi: "हरियाणा / पंजाब", sqft: 9070 },
];

export const UNIT_GROUPS: Record<UnitGroupKey, UnitGroup> = {
  length: {
    base: "m",
    units: [
      { key: "mm", labelEn: "mm", labelHi: "मिमी", factor: 0.001 },
      { key: "cm", labelEn: "cm", labelHi: "सेमी", factor: 0.01 },
      { key: "m", labelEn: "m", labelHi: "मीटर", factor: 1 },
      { key: "in", labelEn: "inch", labelHi: "इंच", factor: 0.0254 },
      { key: "ft", labelEn: "ft", labelHi: "फुट", factor: 0.3048 },
      // A composite input: two boxes (ft + in). The factor is the FEET factor; the
      // inches box is converted separately by `compositeToBase`.
      { key: "ft_in", labelEn: "ft + in", labelHi: "फुट + इंच", factor: 0.3048 },
      { key: "yd", labelEn: "yard", labelHi: "गज़ (yard)", factor: 0.9144 },
      { key: "km", labelEn: "km", labelHi: "किमी", factor: 1000 },
    ],
  },
  area: {
    base: "m2",
    units: [
      { key: "sqft", labelEn: "sqft", labelHi: "वर्ग फुट", factor: SQFT_M2 },
      { key: "sqm", labelEn: "sqm", labelHi: "वर्ग मीटर", factor: 1 },
      { key: "sqyd_gaj", labelEn: "gaj (sq yd)", labelHi: "गज़", factor: 0.836127 },
      { key: "acre", labelEn: "acre", labelHi: "एकड़", factor: 4046.86 },
      { key: "hectare", labelEn: "hectare", labelHi: "हेक्टेयर", factor: 10000 },
      // The one configurable unit. See the warning at the top of this file.
      { key: "bigha", labelEn: "bigha", labelHi: "बीघा", factor: (s) => s.bighaSqft * SQFT_M2 },
      {
        key: "biswa",
        labelEn: "biswa",
        labelHi: "बिस्वा",
        factor: (s) => (s.bighaSqft / 20) * SQFT_M2,
      },
      { key: "gunta", labelEn: "gunta", labelHi: "गुंठा", factor: 101.17 },
      { key: "cent", labelEn: "cent", labelHi: "सेंट", factor: 40.469 },
      { key: "ground", labelEn: "ground", labelHi: "ग्राउंड", factor: 222.967 },
      { key: "kanal", labelEn: "kanal", labelHi: "कनाल", factor: 505.857 },
      { key: "marla", labelEn: "marla", labelHi: "मरला", factor: 25.293 },
    ],
  },
  volume: {
    base: "m3",
    units: [
      { key: "m3", labelEn: "cum (m³)", labelHi: "घन मीटर", factor: 1 },
      { key: "cft", labelEn: "cft", labelHi: "घन फुट", factor: CFT_M3 },
      { key: "brass", labelEn: "brass", labelHi: "ब्रास", factor: 100 * CFT_M3 },
      { key: "litre", labelEn: "litre", labelHi: "लीटर", factor: 0.001 },
      {
        key: "trolley",
        labelEn: "trolley",
        labelHi: "ट्रॉली",
        factor: (s) => s.trolleyCft * CFT_M3,
      },
      {
        key: "tipper_6",
        labelEn: "6-wheeler",
        labelHi: "6-चक्का",
        factor: (s) => s.tipper6Cft * CFT_M3,
      },
      {
        key: "tipper_10",
        labelEn: "10-wheeler",
        labelHi: "10-चक्का",
        factor: (s) => s.tipper10Cft * CFT_M3,
      },
      { key: "cement_bag", labelEn: "cement bag", labelHi: "सीमेंट बोरी", factor: 0.0347 },
    ],
  },
  weight: {
    base: "kg",
    units: [
      { key: "kg", labelEn: "kg", labelHi: "किलो", factor: 1 },
      { key: "quintal", labelEn: "quintal", labelHi: "क्विंटल", factor: 100 },
      { key: "tonne", labelEn: "tonne", labelHi: "टन", factor: 1000 },
      { key: "bag_50", labelEn: "50 kg bag", labelHi: "50 किलो बोरी", factor: 50 },
      { key: "lb", labelEn: "lb", labelHi: "पाउंड", factor: 0.453592 },
    ],
  },
};

export function unitDef(group: UnitGroupKey, unit: string) {
  return UNIT_GROUPS[group].units.find((u) => u.key === unit) ?? UNIT_GROUPS[group].units[0]!;
}

/** The multiplier into the group's base unit, resolving a configurable factor. */
export function unitFactor(group: UnitGroupKey, unit: string, s: CalcSettings): number {
  const def = unitDef(group, unit);
  return typeof def.factor === "function" ? def.factor(s) : def.factor;
}

/** Value in `unit` → value in the group's base unit. */
export function toBase(group: UnitGroupKey, unit: string, value: number, s: CalcSettings): number {
  return value * unitFactor(group, unit, s);
}

/** Value in the group's base unit → value in `unit`. */
export function fromBase(group: UnitGroupKey, unit: string, base: number, s: CalcSettings): number {
  const f = unitFactor(group, unit, s);
  return f === 0 ? 0 : base / f;
}

/** Convert straight between two units of one group. */
export function convert(
  group: UnitGroupKey,
  from: string,
  to: string,
  value: number,
  s: CalcSettings,
): number {
  return fromBase(group, to, toBase(group, from, value, s), s);
}

/** The `ft + in` composite: two boxes → metres. */
export function compositeToBase(feet: number, inches: number): number {
  return feet * 0.3048 + inches * 0.0254;
}

/** Is this unit the two-box composite? */
export function isComposite(unit: string): boolean {
  return unit === "ft_in";
}
