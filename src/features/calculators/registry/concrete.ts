/**
 * A. CONCRETE & RCC.
 *
 * Every one of these ends in the same place — a DRY volume split by a nominal-mix
 * ratio (`mixMaterials`) — so the only thing each calculator actually owns is how it
 * gets from its dimensions to a WET volume. That is deliberate: the mix arithmetic
 * is written once, and a slab, a column and a footing can never disagree about how
 * many bags a cubic metre of M20 needs.
 */
import {
  CONCRETE_GRADES,
  CONST,
  ceilQty,
  gradeOf,
  mixMaterials,
  toBrass,
  toCft,
  toSqft,
} from "../constants";
import { num, str, type Calculator, type Values } from "../types";
import {
  areaField,
  count,
  days,
  dim,
  gradeField,
  intOut,
  moneyOut,
  numField,
  opts,
  out,
  primaryOut,
  rate,
  select,
  thick,
  volField,
  wastage,
  mixOutputs,
} from "./shared";

/** wet volume → the full material block, applying the dry factor + wastage. */
function fromWet(wet: number, v: Values, dryFactor = CONST.DRY_WET_FACTOR) {
  const g = gradeOf(str(v, "grade"));
  const dry = wet * dryFactor * (1 + num(v, "wastage") / 100);
  return {
    wetM3: wet,
    wetCft: toCft(wet),
    wetBrass: toBrass(wet),
    dryM3: dry,
    ...mixMaterials(dry, g.c, g.s, g.a),
  };
}

const wetOutputs = [
  primaryOut("wetM3", "Wet volume", "गीला घनफल", { unitEn: "m³", unitHi: "घन मीटर", precision: 3 }),
  out("wetCft", "Wet volume", "गीला घनफल", {
    unitEn: "cft",
    unitHi: "घन फुट",
    precision: 1,
    group: "main",
  }),
  out("dryM3", "Dry volume", "सूखा घनफल", {
    unitEn: "m³",
    unitHi: "घन मीटर",
    precision: 3,
    group: "check",
  }),
  ...mixOutputs(),
];

const NOTE_EN =
  "Dry volume factor 1.54 applied. M30 and above should be a designed mix — these are nominal-mix ratios per IS 456.";
const NOTE_HI =
  "सूखा घनफल फैक्टर 1.54 लगाया गया है। M30 और उससे ऊपर डिज़ाइन मिक्स होना चाहिए — ये IS 456 के नॉमिनल मिक्स अनुपात हैं।";

const FORMULA = [
  "wet = L × W × D",
  "dry = wet × 1.54 × (1 + wastage/100)",
  "cement = dry × c/(c+s+a) ;  bags = cement ÷ 0.0347",
  "sand = dry × s/(c+s+a) ;  aggregate = dry × a/(c+s+a)",
  "water = bags × 25 litre",
];

export const CONCRETE: Calculator[] = [
  {
    id: "concrete-volume",
    category: "concrete",
    nameEn: "Concrete volume & materials",
    nameHi: "कंक्रीट घनफल और सामान",
    useEn: "Cement, sand, aggregate and water for a concrete pour.",
    useHi: "एक कंक्रीट डलाई के लिए सीमेंट, रेत, गिट्टी और पानी।",
    keywords: ["rcc", "cc", "mix", "concreting", "dalai", "डलाई", "कंक्रीट", "m20", "m25"],
    fields: [
      dim("length", "Length", "लंबाई"),
      dim("width", "Width", "चौड़ाई"),
      dim("depth", "Depth / Thickness", "गहराई / मोटाई", { defaultUnit: "in" }),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => fromWet(num(v, "length") * num(v, "width") * num(v, "depth"), v),
    outputs: wetOutputs,
    formula: FORMULA,
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
    warn: (v) =>
      num(v, "depth") > 1
        ? {
            en: "Thickness over 1 m — check the unit you picked.",
            hi: "मोटाई 1 मीटर से ज़्यादा है — यूनिट जाँच लें।",
          }
        : null,
  },
  {
    id: "concrete-slab",
    category: "concrete",
    nameEn: "Slab concrete",
    nameHi: "स्लैब कंक्रीट",
    useEn: "Concrete for a floor or roof slab.",
    useHi: "छत या फर्श की स्लैब का कंक्रीट।",
    keywords: ["chhat", "छत", "roof slab", "lintel", "chajja"],
    fields: [
      dim("length", "Length", "लंबाई"),
      dim("width", "Width", "चौड़ाई"),
      thick("thickness", "Thickness", "मोटाई", { default: 125 }),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => {
      const area = num(v, "length") * num(v, "width");
      return { areaM2: area, areaSqft: toSqft(area), ...fromWet(area * num(v, "thickness"), v) };
    },
    outputs: [
      ...wetOutputs,
      out("areaSqft", "Slab area", "स्लैब क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "check",
      }),
      out("areaM2", "Slab area", "स्लैब क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        group: "check",
      }),
    ],
    formula: ["volume = L × W × thickness", ...FORMULA.slice(1)],
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
  },
  {
    id: "concrete-column",
    category: "concrete",
    nameEn: "Column concrete",
    nameHi: "कॉलम कंक्रीट",
    useEn: "Concrete for rectangular or circular columns.",
    useHi: "चौकोर या गोल कॉलम का कंक्रीट।",
    keywords: ["pillar", "खंभा", "column", "peelar"],
    fields: [
      select(
        "shape",
        "Shape",
        "आकार",
        opts(["rect", "Rectangular", "चौकोर"], ["circular", "Circular", "गोल"]),
        "rect",
      ),
      dim("cl", "Length", "लंबाई", { defaultUnit: "in", showIf: (v) => str(v, "shape") === "rect" }),
      dim("cw", "Width", "चौड़ाई", { defaultUnit: "in", showIf: (v) => str(v, "shape") === "rect" }),
      dim("dia", "Diameter", "व्यास", {
        defaultUnit: "in",
        showIf: (v) => str(v, "shape") === "circular",
      }),
      dim("height", "Height", "ऊंचाई"),
      count("nos", "Number of columns", "कॉलम की संख्या", 1),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => {
      const one =
        str(v, "shape") === "circular"
          ? Math.PI * Math.pow(num(v, "dia") / 2, 2) * num(v, "height")
          : num(v, "cl") * num(v, "cw") * num(v, "height");
      return { perColumnM3: one, ...fromWet(one * num(v, "nos"), v) };
    },
    outputs: [
      ...wetOutputs,
      out("perColumnM3", "Per column", "प्रति कॉलम", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
    ],
    formula: ["rect: L × W × H × N", "circular: π × (D/2)² × H × N", ...FORMULA.slice(1)],
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
  },
  {
    id: "concrete-beam",
    category: "concrete",
    nameEn: "Beam concrete",
    nameHi: "बीम कंक्रीट",
    keywords: ["beam", "बीम", "girder"],
    fields: [
      dim("bw", "Width", "चौड़ाई", { defaultUnit: "in" }),
      dim("bd", "Depth", "गहराई", { defaultUnit: "in" }),
      dim("span", "Length", "लंबाई"),
      count("nos", "Number of beams", "बीम की संख्या", 1),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => {
      const one = num(v, "bw") * num(v, "bd") * num(v, "span");
      return { perBeamM3: one, ...fromWet(one * num(v, "nos"), v) };
    },
    outputs: [
      ...wetOutputs,
      out("perBeamM3", "Per beam", "प्रति बीम", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
    ],
    formula: ["volume = W × D × span × N", ...FORMULA.slice(1)],
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
  },
  {
    id: "concrete-footing",
    category: "concrete",
    nameEn: "Footing concrete",
    nameHi: "फुटिंग कंक्रीट",
    useEn: "Isolated, sloped, combined or raft footings, plus the PCC bed under them.",
    useHi: "फुटिंग (सादा / ढलान वाली / राफ्ट) और उसके नीचे का PCC बेड।",
    keywords: ["foundation", "neev", "नींव", "footing", "raft", "pcc bed"],
    fields: [
      select(
        "ftype",
        "Footing type",
        "फुटिंग का प्रकार",
        opts(
          ["isolated", "Isolated", "अलग-अलग"],
          ["sloped", "Sloped", "ढलान वाली"],
          ["combined", "Combined", "संयुक्त"],
          ["raft", "Raft", "राफ्ट"],
        ),
        "isolated",
      ),
      dim("fl", "Length", "लंबाई"),
      dim("fw", "Width", "चौड़ाई"),
      dim("h1", "Depth (bottom block)", "गहराई (नीचे का हिस्सा)", { defaultUnit: "in" }),
      dim("h2", "Sloped height", "ढलान की ऊंचाई", {
        defaultUnit: "in",
        showIf: (v) => str(v, "ftype") === "sloped",
      }),
      dim("tl", "Top length", "ऊपर की लंबाई", {
        defaultUnit: "in",
        showIf: (v) => str(v, "ftype") === "sloped",
      }),
      dim("tw", "Top width", "ऊपर की चौड़ाई", {
        defaultUnit: "in",
        showIf: (v) => str(v, "ftype") === "sloped",
      }),
      count("nos", "Number of footings", "फुटिंग की संख्या", 1),
      thick("pcc", "PCC bed thickness", "PCC बेड मोटाई", { default: 100 }),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => {
      const a1 = num(v, "fl") * num(v, "fw");
      const block = a1 * num(v, "h1");
      // Prismoidal frustum: V = (h/3)(A1 + A2 + √(A1·A2)).
      const a2 = num(v, "tl") * num(v, "tw");
      const slope =
        str(v, "ftype") === "sloped" ? (num(v, "h2") / 3) * (a1 + a2 + Math.sqrt(a1 * a2)) : 0;
      const one = block + slope;
      return {
        perFootingM3: one,
        pccM3: a1 * num(v, "pcc") * num(v, "nos"),
        ...fromWet(one * num(v, "nos"), v),
      };
    },
    outputs: [
      ...wetOutputs,
      out("perFootingM3", "Per footing", "प्रति फुटिंग", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
      out("pccM3", "PCC bed volume", "PCC बेड घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "material",
      }),
    ],
    formula: ["block = L × W × h1", "sloped top = (h2/3)(A1 + A2 + √(A1×A2))", ...FORMULA.slice(1)],
    notesEn: `${NOTE_EN} The PCC bed is reported separately — it is a leaner mix and is not included in the cement above.`,
    notesHi: `${NOTE_HI} PCC बेड अलग से दिखाया गया है — वह लीन मिक्स है और ऊपर के सीमेंट में शामिल नहीं है।`,
  },
  {
    id: "concrete-staircase",
    category: "concrete",
    nameEn: "Staircase concrete",
    nameHi: "सीढ़ी कंक्रीट",
    keywords: ["stairs", "seedhi", "सीढ़ी", "steps", "waist slab"],
    fields: [
      count("steps", "Number of steps", "सीढ़ियों की संख्या", 12),
      dim("tread", "Tread", "चढ़ाव (tread)", { defaultUnit: "in", default: 10 }),
      dim("riser", "Riser", "ऊंचाई (riser)", { defaultUnit: "in", default: 6 }),
      thick("waist", "Waist slab thickness", "वेस्ट स्लैब मोटाई", { default: 150 }),
      dim("flight", "Width of flight", "सीढ़ी की चौड़ाई", { default: 3.5 }),
      gradeField(),
      wastage(5),
    ],
    compute: (v) => {
      const steps = num(v, "steps");
      const t = num(v, "tread");
      const r = num(v, "riser");
      const w = num(v, "flight");
      // Each step is a triangular wedge; the waist is a sloped slab along the going.
      const stepV = 0.5 * t * r * steps * w;
      const going = t * steps;
      const slope = Math.sqrt(going * going + r * steps * (r * steps));
      const waistV = slope * w * num(v, "waist");
      return { stepM3: stepV, waistM3: waistV, ...fromWet(stepV + waistV, v) };
    },
    outputs: [
      ...wetOutputs,
      out("stepM3", "Steps volume", "सीढ़ियों का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
      out("waistM3", "Waist slab volume", "वेस्ट स्लैब घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
    ],
    formula: [
      "steps = ½ × tread × riser × N × width",
      "waist = √(going² + rise²) × width × waist thickness",
      ...FORMULA.slice(1),
    ],
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
  },
  {
    id: "pcc-calculator",
    category: "concrete",
    nameEn: "PCC / lean concrete",
    nameHi: "PCC / लीन कंक्रीट",
    useEn: "The lean bed under a footing or floor.",
    useHi: "फुटिंग या फर्श के नीचे का लीन बेड।",
    keywords: ["pcc", "lean", "बेस", "soling", "base concrete"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      thick("thickness", "Thickness", "मोटाई", { default: 100 }),
      select(
        "grade",
        "Grade",
        "ग्रेड",
        CONCRETE_GRADES.slice(0, 4).map((g) => ({
          value: g.value,
          labelEn: g.labelEn,
          labelHi: g.labelHi,
        })),
        "M10",
      ),
      wastage(5),
    ],
    compute: (v) => fromWet(num(v, "area") * num(v, "thickness"), v),
    outputs: wetOutputs,
    formula: ["volume = area × thickness", ...FORMULA.slice(1)],
    notesEn: NOTE_EN,
    notesHi: NOTE_HI,
  },
  {
    id: "concrete-cost-compare",
    category: "concrete",
    nameEn: "RMC vs site-mix",
    nameHi: "RMC बनाम साइट-मिक्स",
    useEn: "Is ready-mix cheaper than mixing on site for this pour?",
    useHi: "इस डलाई के लिए रेडी-मिक्स सस्ता है या साइट पर मिक्स करना?",
    keywords: ["rmc", "ready mix", "compare", "तुलना", "cost"],
    fields: [
      volField("volume", "Concrete volume", "कंक्रीट घनफल"),
      rate("rmcRate", "RMC rate", "RMC रेट", { suffixEn: "₹/m³", suffixHi: "₹/घन मीटर" }),
      gradeField(),
      rate("cementRate", "Cement rate", "सीमेंट रेट", {
        suffixEn: "₹/bag",
        suffixHi: "₹/बोरी",
        default: 380,
      }),
      rate("sandRate", "Sand rate", "रेत रेट", {
        suffixEn: "₹/brass",
        suffixHi: "₹/ब्रास",
        default: 5000,
      }),
      rate("aggRate", "Aggregate rate", "गिट्टी रेट", {
        suffixEn: "₹/brass",
        suffixHi: "₹/ब्रास",
        default: 4500,
      }),
      rate("labourRate", "Labour + mixing", "मज़दूरी + मिक्सिंग", {
        suffixEn: "₹/m³",
        suffixHi: "₹/घन मीटर",
        default: 900,
      }),
    ],
    compute: (v) => {
      const vol = num(v, "volume");
      const g = gradeOf(str(v, "grade"));
      const m = mixMaterials(vol * CONST.DRY_WET_FACTOR, g.c, g.s, g.a);
      const rmc = vol * num(v, "rmcRate");
      const site =
        m.cementBags * num(v, "cementRate") +
        m.sandBrass * num(v, "sandRate") +
        m.aggBrass * num(v, "aggRate") +
        vol * num(v, "labourRate");
      const perM3Site = vol === 0 ? 0 : site / vol;
      const diffPerM3 = num(v, "rmcRate") - perM3Site;
      return {
        rmcTotal: rmc,
        siteTotal: site,
        difference: Math.abs(rmc - site),
        cheaperIsSite: site < rmc ? 1 : 0,
        siteRatePerM3: perM3Site,
        breakEvenM3: diffPerM3 === 0 ? 0 : Math.abs(site / (vol === 0 ? 1 : vol)),
      };
    },
    outputs: [
      primaryOut("difference", "Difference", "अंतर", { format: "currency", precision: 0 }),
      out("cheaperIsSite", "Site-mix is cheaper (1 = yes)", "साइट-मिक्स सस्ता है (1 = हाँ)", {
        format: "integer",
        precision: 0,
        group: "check",
      }),
      moneyOut("rmcTotal", "RMC total", "RMC कुल"),
      moneyOut("siteTotal", "Site-mix total", "साइट-मिक्स कुल"),
      moneyOut("siteRatePerM3", "Site-mix rate per m³", "साइट-मिक्स रेट प्रति घन मीटर"),
    ],
    formula: [
      "RMC = volume × RMC rate",
      "site = bags×rate + sand brass×rate + agg brass×rate + volume×labour",
    ],
    notesEn:
      "Site-mix materials are priced off the DRY volume (1.54 factor) with no wastage added — add your own wastage to the rates if you carry it.",
    notesHi:
      "साइट-मिक्स का सामान सूखे घनफल (1.54) पर लगाया गया है, बर्बादी अलग से नहीं जोड़ी — ज़रूरत हो तो रेट में जोड़ लें।",
  },
  {
    id: "curing-water",
    category: "concrete",
    nameEn: "Curing water",
    nameHi: "तराई का पानी",
    useEn: "How much water — and how many tankers — a cure needs.",
    useHi: "तराई में कितना पानी और कितने टैंकर लगेंगे।",
    keywords: ["curing", "tarai", "तराई", "water", "pani", "tanker"],
    fields: [
      areaField("area", "Area to cure", "तराई का क्षेत्रफल"),
      days("days", "Curing days", "तराई के दिन", 14),
      numField("perDay", "Water per m² per day", "पानी प्रति वर्ग मीटर प्रति दिन", {
        default: 5,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
      numField("tanker", "Tanker capacity", "टैंकर क्षमता", {
        default: 5000,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
    ],
    compute: (v) => {
      const litres = num(v, "area") * num(v, "days") * num(v, "perDay");
      const cap = num(v, "tanker");
      return { litres, tankers: cap > 0 ? ceilQty(litres / cap) : 0 };
    },
    outputs: [
      primaryOut("litres", "Total water", "कुल पानी", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      intOut("tankers", "Tanker loads", "टैंकर", { unitEn: "trips", unitHi: "फेरे", group: "main" }),
    ],
    formula: [
      "litres = area × days × litres per m² per day",
      "tankers = ⌈litres ÷ tanker capacity⌉",
    ],
    notesEn:
      "Ponding a slab uses far more than spraying a wall — 5 litre/m²/day is a spray-curing figure.",
    notesHi:
      "स्लैब में पानी भरकर तराई करने में इससे कहीं ज़्यादा लगता है — 5 लीटर/वर्ग मीटर/दिन छिड़काव का आँकड़ा है।",
  },
];
