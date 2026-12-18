/**
 * L. CONVERSION & UTILITY — the most-used calculators in the whole catalogue.
 *
 * A Rajasthan contractor converts bigha↔gaj and brass↔cft several times a day, so
 * these are built first, opened fastest, and shown to EVERY role including the worker.
 *
 * Each converter reports the value in EVERY unit of its family at once rather than
 * asking for a "to" unit and giving one answer — the second conversion was always
 * going to be asked for anyway, and a table removes a whole round trip.
 */
import { CONST, MATERIAL_OPTIONS, ceilQty, densityOf } from "../constants";
import { compositeToBase, fromBase, unitFactor, UNIT_GROUPS } from "../units";
import {
  num,
  str,
  type Calculator,
  type CalcOutput,
  type UnitGroupKey,
  type Values,
} from "../types";
import { areaField, numField, opts, out, primaryOut, select, volField, wtField } from "./shared";

/** One output row per unit of a group — the "table" every converter ends with. */
function unitTable(group: UnitGroupKey, prefix: string, primary?: string): CalcOutput[] {
  return UNIT_GROUPS[group].units
    .filter((u) => u.key !== "ft_in")
    .map((u) =>
      (u.key === primary ? primaryOut : out)(`${prefix}_${u.key}`, u.labelEn, u.labelHi, {
        precision: 4,
        group: "main",
      }),
    );
}

/** Fill that table: base value → one entry per unit. */
function fillTable(
  group: UnitGroupKey,
  prefix: string,
  base: number,
  s: Parameters<typeof fromBase>[3],
) {
  const o: Record<string, number> = {};
  for (const u of UNIT_GROUPS[group].units) {
    if (u.key === "ft_in") continue;
    o[`${prefix}_${u.key}`] = fromBase(group, u.key, base, s);
  }
  return o;
}

export const CONVERT: Calculator[] = [
  {
    id: "land-area-converter",
    category: "convert",
    nameEn: "Land area converter",
    nameHi: "ज़मीन का क्षेत्रफल कन्वर्टर",
    useEn: "Bigha ↔ sqft ↔ gaj ↔ acre — and every other land unit at once.",
    useHi: "बीघा ↔ वर्ग फुट ↔ गज़ ↔ एकड़ — और बाकी सब एक साथ।",
    keywords: [
      "bigha",
      "बीघा",
      "gaj",
      "गज़",
      "acre",
      "एकड़",
      "biswa",
      "land",
      "ज़मीन",
      "plot",
      "marla",
      "kanal",
      "cent",
    ],
    fields: [areaField("value", "Value", "मान", { defaultUnit: "bigha", default: 1 })],
    compute: (v, s) => fillTable("area", "a", num(v, "value"), s),
    outputs: unitTable("area", "a", "sqft"),
    formula: [
      "every unit is converted through m²",
      "1 sqft = 0.092903 m² · 1 gaj = 0.836127 m² · 1 acre = 4046.86 m²",
    ],
    notesEn:
      "⚠️ A bigha is NOT a fixed unit — it differs by state (Rajasthan pucca 27,225 sqft · MP 12,000 · Haryana 9,070). The value used here comes from your Settings; change it there if you work in another state.",
    notesHi:
      "⚠️ बीघा तय इकाई नहीं है — हर राज्य में अलग है (राजस्थान पक्का 27,225 वर्ग फुट · म.प्र. 12,000 · हरियाणा 9,070)। यहाँ आपकी सेटिंग वाला मान लगा है; दूसरे राज्य में काम हो तो वहीं बदलें।",
  },
  {
    id: "unit-converter",
    category: "convert",
    nameEn: "General unit converter",
    nameHi: "सामान्य यूनिट कन्वर्टर",
    keywords: ["convert", "कन्वर्ट", "unit", "यूनिट", "metre", "feet", "kg", "litre"],
    fields: [
      select(
        "group",
        "Category",
        "श्रेणी",
        opts(
          ["length", "Length", "लंबाई"],
          ["area", "Area", "क्षेत्रफल"],
          ["volume", "Volume", "घनफल"],
          ["weight", "Weight", "वज़न"],
        ),
        "length",
      ),
      {
        key: "lengthValue",
        labelEn: "Value",
        labelHi: "मान",
        type: "number",
        unit: "length",
        defaultUnit: "ft",
        default: 1,
        showIf: (v) => str(v, "group") === "length",
      },
      areaField("areaValue", "Value", "मान", {
        default: 1,
        showIf: (v) => str(v, "group") === "area",
      }),
      volField("volumeValue", "Value", "मान", {
        default: 1,
        showIf: (v) => str(v, "group") === "volume",
      }),
      wtField("weightValue", "Value", "मान", {
        default: 1,
        showIf: (v) => str(v, "group") === "weight",
      }),
    ],
    compute: (v, s) => {
      const g = str(v, "group") as UnitGroupKey;
      const base = num(v, `${g}Value`);
      return fillTable(g, g, base, s);
    },
    // One primary PER GROUP. Only one group is ever visible, so `runCalculator` still
    // sees exactly one primary among the visible rows.
    outputs: (["length", "area", "volume", "weight"] as UnitGroupKey[]).flatMap((g) =>
      unitTable(g, g, { length: "m", area: "sqft", volume: "cft", weight: "kg" }[g]).map((o) => ({
        ...o,
        showIf: (v: Values) => str(v, "group") === g,
      })),
    ),
    formula: ["each family converts through its base unit: metre · m² · m³ · kg"],
    notesEn:
      "Only the chosen family is shown. Bigha, trolley and tipper sizes come from your Settings.",
    notesHi: "सिर्फ़ चुनी हुई श्रेणी दिखती है। बीघा, ट्रॉली और टिप्पर के नाप आपकी सेटिंग से आते हैं।",
  },
  {
    id: "feet-inch-converter",
    category: "convert",
    nameEn: "Feet-inch ↔ metric",
    nameHi: "फुट-इंच ↔ मीटर",
    useEn: "The measurement a mistri calls out, in the units a drawing uses.",
    useHi: "मिस्त्री जो नाप बोलता है, वही ड्रॉइंग की यूनिट में।",
    keywords: ["feet", "फुट", "inch", "इंच", "metre", "मीटर", "mm", "fraction", "tape"],
    fields: [
      numField("feet", "Feet", "फुट", { default: 0, suffixEn: "ft", suffixHi: "फुट" }),
      numField("inches", "Inches", "इंच", { default: 0, suffixEn: "in", suffixHi: "इंच" }),
      select(
        "fraction",
        "Fraction",
        "हिस्सा",
        opts(
          ["0", "None", "कोई नहीं"],
          ["0.5", "½", "½"],
          ["0.25", "¼", "¼"],
          ["0.75", "¾", "¾"],
          ["0.125", "⅛", "⅛"],
          ["0.0625", "1/16", "1/16"],
        ),
        "0",
      ),
    ],
    compute: (v) => {
      const inches = num(v, "inches") + (Number(str(v, "fraction")) || 0);
      const m = compositeToBase(num(v, "feet"), inches);
      return {
        m,
        cm: m * 100,
        mm: m * 1000,
        decimalFeet: m / 0.3048,
        totalInches: m / 0.0254,
      };
    },
    outputs: [
      primaryOut("m", "Metres", "मीटर", { unitEn: "m", unitHi: "मीटर", precision: 4 }),
      out("cm", "Centimetres", "सेंटीमीटर", {
        unitEn: "cm",
        unitHi: "सेमी",
        precision: 2,
        group: "main",
      }),
      out("mm", "Millimetres", "मिलीमीटर", {
        unitEn: "mm",
        unitHi: "मिमी",
        precision: 1,
        group: "main",
      }),
      out("decimalFeet", "Decimal feet", "दशमलव फुट", { unitEn: "ft", unitHi: "फुट", precision: 4 }),
      out("totalInches", "Total inches", "कुल इंच", { unitEn: "in", unitHi: "इंच", precision: 3 }),
    ],
    formula: ["metres = feet × 0.3048 + inches × 0.0254"],
    notesEn: "The fraction adds to the inches box — 5 ft, 6 in, ½ is 5 ft 6½ in.",
    notesHi: "हिस्सा इंच में जुड़ता है — 5 फुट, 6 इंच, ½ यानी 5 फुट 6½ इंच।",
  },
  {
    id: "brass-cft-converter",
    category: "convert",
    nameEn: "Brass / CFT / CUM",
    nameHi: "ब्रास / घन फुट / घन मीटर",
    useEn: "How sand and aggregate are actually bought — brass, trolleys and tippers.",
    useHi: "रेत और गिट्टी असल में जैसे खरीदी जाती है — ब्रास, ट्रॉली और टिप्पर।",
    keywords: ["brass", "ब्रास", "cft", "घन फुट", "cum", "trolley", "ट्रॉली", "tipper", "sand", "रेत"],
    fields: [
      volField("value", "Value", "मान", { defaultUnit: "brass", default: 1 }),
      select(
        "material",
        "Material (for weight)",
        "सामान (वज़न के लिए)",
        MATERIAL_OPTIONS,
        "sand_dry",
      ),
    ],
    compute: (v, s) => {
      const base = num(v, "value");
      return {
        ...fillTable("volume", "v", base, s),
        weightKg: base * densityOf(str(v, "material")),
        weightTonne: (base * densityOf(str(v, "material"))) / 1000,
      };
    },
    outputs: [
      ...unitTable("volume", "v", "cft"),
      out("weightKg", "Weight", "वज़न", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 0,
        group: "check",
      }),
      out("weightTonne", "Weight", "वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "check",
      }),
    ],
    formula: ["1 brass = 100 cft = 2.83168 m³", "weight = volume × material density"],
    notesEn:
      "Trolley and tipper capacities are configurable in Settings — the defaults are 100, 400 and 600 cft.",
    notesHi: "ट्रॉली और टिप्पर की क्षमता सेटिंग में बदली जा सकती है — डिफ़ॉल्ट 100, 400 और 600 घन फुट हैं।",
  },
  {
    id: "cement-converter",
    category: "convert",
    nameEn: "Cement bags ↔ kg ↔ m³",
    nameHi: "सीमेंट बोरी ↔ किलो ↔ घन मीटर",
    keywords: ["cement", "सीमेंट", "bag", "बोरी", "bori", "50 kg", "convert"],
    fields: [
      numField("value", "Value", "मान", { default: 1 }),
      select(
        "from",
        "Unit",
        "यूनिट",
        opts(
          ["bags", "Bags (50 kg)", "बोरी (50 किलो)"],
          ["kg", "Kilograms", "किलो"],
          ["m3", "Cubic metres", "घन मीटर"],
          ["cft", "Cubic feet", "घन फुट"],
        ),
        "bags",
      ),
    ],
    compute: (v) => {
      const val = num(v, "value");
      const from = str(v, "from");
      const bags =
        from === "bags"
          ? val
          : from === "kg"
            ? val / CONST.CEMENT_BAG_KG
            : from === "m3"
              ? val / CONST.CEMENT_BAG_M3
              : (val * CONST.CFT_M3) / CONST.CEMENT_BAG_M3;
      return {
        bags,
        kg: bags * CONST.CEMENT_BAG_KG,
        m3: bags * CONST.CEMENT_BAG_M3,
        cft: (bags * CONST.CEMENT_BAG_M3) / CONST.CFT_M3,
        tonne: (bags * CONST.CEMENT_BAG_KG) / 1000,
      };
    },
    outputs: [
      primaryOut("bags", "Bags", "बोरी", { unitEn: "bags", unitHi: "बोरी", precision: 2 }),
      out("kg", "Weight", "वज़न", { unitEn: "kg", unitHi: "किलो", precision: 1, group: "main" }),
      out("m3", "Volume", "घनफल", { unitEn: "m³", unitHi: "घन मीटर", precision: 4, group: "main" }),
      out("cft", "Volume", "घनफल", { unitEn: "cft", unitHi: "घन फुट", precision: 3, group: "main" }),
      out("tonne", "Weight", "वज़न", { unitEn: "tonne", unitHi: "टन", precision: 3 }),
    ],
    formula: ["1 bag = 50 kg = 0.0347 m³ = 1.226 cft"],
    notesEn:
      "Bags here are NOT rounded up — this is a conversion, not an order. Order quantities come from the quantity calculators.",
    notesHi:
      "यहाँ बोरी ऊपर की ओर पूर्णांक नहीं की गई — यह सिर्फ़ बदलाव है, ऑर्डर नहीं। ऑर्डर की मात्रा मात्रा वाले कैलकुलेटर से लें।",
  },
  {
    id: "material-weight",
    category: "convert",
    nameEn: "Material weight & density",
    nameHi: "सामान का वज़न और घनत्व",
    useEn: "What a volume of any site material weighs, and how many trips it takes.",
    useHi: "किसी भी सामान के घनफल का वज़न, और कितने फेरे लगेंगे।",
    keywords: ["weight", "वज़न", "density", "घनत्व", "tonne", "material", "sand", "gitti", "गिट्टी"],
    fields: [
      select("material", "Material", "सामान", MATERIAL_OPTIONS, "sand_dry"),
      volField("volume", "Volume", "घनफल", { defaultUnit: "brass", default: 1 }),
      numField("vehicleTonne", "Vehicle capacity", "गाड़ी की क्षमता", {
        default: 16,
        suffixEn: "tonne",
        suffixHi: "टन",
      }),
    ],
    compute: (v) => {
      const d = densityOf(str(v, "material"));
      const m3 = num(v, "volume");
      const kg = m3 * d;
      const cap = num(v, "vehicleTonne");
      return {
        kg,
        tonne: kg / 1000,
        quintal: kg / 100,
        density: d,
        trips: cap > 0 ? ceilQty(kg / 1000 / cap) : 0,
        cft: m3 / CONST.CFT_M3,
      };
    },
    outputs: [
      primaryOut("tonne", "Weight", "वज़न", { unitEn: "tonne", unitHi: "टन", precision: 3 }),
      out("kg", "Weight", "वज़न", { unitEn: "kg", unitHi: "किलो", precision: 0, group: "main" }),
      out("quintal", "Weight", "वज़न", { unitEn: "quintal", unitHi: "क्विंटल", precision: 2 }),
      out("cft", "Volume", "घनफल", {
        unitEn: "cft",
        unitHi: "घन फुट",
        precision: 1,
        group: "check",
      }),
      out("density", "Density used", "लगाया गया घनत्व", {
        unitEn: "kg/m³",
        unitHi: "किग्रा/घन मी",
        precision: 0,
        group: "check",
      }),
      out("trips", "Trips by weight", "वज़न से फेरे", {
        format: "integer",
        precision: 0,
        unitEn: "trips",
        unitHi: "फेरे",
      }),
    ],
    formula: ["weight = volume × density", "trips = ⌈tonnes ÷ vehicle capacity⌉"],
    notesEn:
      "Densities: cement 1440 · dry sand 1600 · wet sand 1760 · 20 mm aggregate 1500 · brick 1900 · RCC 2500 · steel 7850 kg/m³.",
    notesHi:
      "घनत्व: सीमेंट 1440 · सूखी रेत 1600 · गीली रेत 1760 · 20 मिमी गिट्टी 1500 · ईंट 1900 · आर.सी.सी. 2500 · सरिया 7850 किग्रा/घन मी।",
  },
  {
    id: "rate-converter",
    category: "convert",
    nameEn: "Rate per sqft ↔ per sqm",
    nameHi: "रेट प्रति वर्ग फुट ↔ प्रति वर्ग मीटर",
    keywords: ["rate", "रेट", "per sqft", "per sqm", "convert rate", "gaj rate"],
    fields: [
      numField("rate", "Rate", "रेट", { default: 0, suffixEn: "₹", suffixHi: "₹" }),
      select(
        "from",
        "Rate is per",
        "रेट किस पर है",
        opts(
          ["sqft", "sqft", "वर्ग फुट"],
          ["sqm", "sqm", "वर्ग मीटर"],
          ["sqyd_gaj", "gaj", "गज़"],
          ["bigha", "bigha", "बीघा"],
          ["acre", "acre", "एकड़"],
        ),
        "sqft",
      ),
    ],
    compute: (v, s) => {
      const r = num(v, "rate");
      // A rate per unit AREA scales with the unit's SIZE — the inverse of how an area
      // converts. ₹100/sqft is ₹1076/sqm, not ₹9.29/sqm.
      const perM2 = r / (unitFactor("area", str(v, "from"), s) || 1);
      const per = (unit: string) => perM2 * unitFactor("area", unit, s);
      return {
        perSqft: per("sqft"),
        perSqm: per("sqm"),
        perGaj: per("sqyd_gaj"),
        perBigha: per("bigha"),
        perAcre: per("acre"),
      };
    },
    outputs: [
      primaryOut("perSqft", "Per sqft", "प्रति वर्ग फुट", { format: "currency", precision: 2 }),
      out("perSqm", "Per sqm", "प्रति वर्ग मीटर", {
        format: "currency",
        precision: 2,
        group: "main",
      }),
      out("perGaj", "Per gaj", "प्रति गज़", { format: "currency", precision: 2, group: "main" }),
      out("perBigha", "Per bigha", "प्रति बीघा", { format: "currency", precision: 0 }),
      out("perAcre", "Per acre", "प्रति एकड़", { format: "currency", precision: 0 }),
    ],
    formula: [
      "rate per m² = rate ÷ (size of the given unit in m²)",
      "rate per any unit = rate per m² × that unit in m²",
    ],
    notesEn:
      "A rate moves the OPPOSITE way to an area: a bigger unit carries a bigger rate. Bigha uses your Settings value.",
    notesHi: "रेट क्षेत्रफल के उलट चलता है: बड़ी इकाई का रेट बड़ा होता है। बीघा आपकी सेटिंग वाला मान लेता है।",
  },
  {
    id: "percentage",
    category: "convert",
    nameEn: "Percentage / discount",
    nameHi: "प्रतिशत / छूट",
    keywords: ["percentage", "प्रतिशत", "percent", "discount", "छूट", "increase", "difference"],
    fields: [
      numField("a", "Value", "मान", { default: 0 }),
      numField("b", "Percentage / second value", "प्रतिशत / दूसरा मान", { default: 0 }),
      select(
        "mode",
        "Operation",
        "क्या करना है",
        opts(
          ["of", "B% of A", "A का B%"],
          ["increase", "A increased by B%", "A में B% बढ़ोतरी"],
          ["decrease", "A decreased by B%", "A में B% छूट"],
          ["difference", "B is what % of A", "B, A का कितने %"],
          ["change", "% change from A to B", "A से B तक % बदलाव"],
        ),
        "of",
      ),
    ],
    compute: (v) => {
      const a = num(v, "a");
      const b = num(v, "b");
      const mode = str(v, "mode");
      const result =
        mode === "of"
          ? (a * b) / 100
          : mode === "increase"
            ? a * (1 + b / 100)
            : mode === "decrease"
              ? a * (1 - b / 100)
              : mode === "difference"
                ? a === 0
                  ? 0
                  : (b / a) * 100
                : a === 0
                  ? 0
                  : ((b - a) / a) * 100;
      return {
        result,
        amount: mode === "increase" || mode === "decrease" ? Math.abs(result - a) : (a * b) / 100,
      };
    },
    outputs: [
      primaryOut("result", "Result", "नतीजा", { precision: 2 }),
      out("amount", "Change amount", "बदलाव की राशि", { precision: 2, group: "check" }),
    ],
    formula: [
      "B% of A = A × B ÷ 100",
      "increase = A × (1 + B/100)",
      "% change = (B − A) ÷ A × 100",
    ],
    notesEn:
      "A 20% discount followed by a 20% increase does not return the original number — that is arithmetic, not a bug.",
    notesHi: "20% छूट के बाद 20% बढ़ोतरी करने पर पहला मान वापस नहीं आता — यह गणित है, गड़बड़ नहीं।",
  },
];
