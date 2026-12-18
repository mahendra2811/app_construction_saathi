/**
 * G. WATER, PLUMBING & SANITATION.
 *
 * Everything here ends in LITRES, because that is the unit a tank is bought in and
 * the one an owner actually understands. m³ is reported alongside for the drawing.
 */
import { ceilQty, floorQty, toCft } from "../constants";
import { flag, num, str, type Calculator } from "../types";
import {
  areaField,
  count,
  days,
  dim,
  intOut,
  moneyOut,
  numField,
  opts,
  out,
  primaryOut,
  rate,
  select,
  thick,
  toggle,
} from "./shared";

const M3_L = 1000;

export const WATER: Calculator[] = [
  {
    id: "water-tank",
    category: "water",
    nameEn: "Water tank capacity",
    nameHi: "पानी की टंकी की क्षमता",
    useEn: "Litres a tank of given dimensions holds.",
    useHi: "दिए गए नाप की टंकी में कितने लीटर आएँगे।",
    keywords: ["tank", "टंकी", "tanki", "water tank", "capacity", "litre", "sintex"],
    fields: [
      select(
        "shape",
        "Shape",
        "आकार",
        opts(["rect", "Rectangular", "चौकोर"], ["cylindrical", "Cylindrical", "गोल (बेलनाकार)"]),
        "rect",
      ),
      dim("length", "Length", "लंबाई", { showIf: (v) => str(v, "shape") === "rect" }),
      dim("width", "Width", "चौड़ाई", { showIf: (v) => str(v, "shape") === "rect" }),
      dim("dia", "Diameter", "व्यास", { showIf: (v) => str(v, "shape") === "cylindrical" }),
      dim("height", "Height / depth", "ऊंचाई / गहराई"),
      thick("freeboard", "Freeboard", "फ्रीबोर्ड", { default: 150 }),
      numField("standard", "Standard tank size", "बनी-बनाई टंकी का साइज़", {
        default: 1000,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
    ],
    compute: (v) => {
      const h = num(v, "height");
      const areaBase =
        str(v, "shape") === "cylindrical"
          ? Math.PI * Math.pow(num(v, "dia") / 2, 2)
          : num(v, "length") * num(v, "width");
      const gross = areaBase * h;
      const usable = areaBase * Math.max(h - num(v, "freeboard"), 0);
      const std = num(v, "standard");
      return {
        litres: gross * M3_L,
        m3: gross,
        usableLitres: usable * M3_L,
        cft: toCft(gross),
        standardTanks: std > 0 ? ceilQty((usable * M3_L) / std) : 0,
      };
    },
    outputs: [
      primaryOut("litres", "Capacity", "क्षमता", { unitEn: "litre", unitHi: "लीटर", precision: 0 }),
      out("usableLitres", "Usable after freeboard", "फ्रीबोर्ड के बाद उपयोगी", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "main",
      }),
      out("m3", "Capacity", "क्षमता", { unitEn: "m³", unitHi: "घन मीटर", precision: 3 }),
      out("cft", "Capacity", "क्षमता", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
      intOut("standardTanks", "Equivalent standard tanks", "बनी-बनाई टंकियाँ", {
        unitEn: "nos",
        unitHi: "नग",
        group: "check",
      }),
    ],
    formula: [
      "rect: L × W × H × 1000 litre",
      "cylindrical: π × (D/2)² × H × 1000 litre",
      "usable = capacity minus freeboard depth",
    ],
    notesEn: "Freeboard is the empty space left at the top — never count it as storage.",
    notesHi: "फ्रीबोर्ड ऊपर छोड़ी गई खाली जगह है — उसे भंडारण में मत गिनें।",
  },
  {
    id: "underground-sump",
    category: "water",
    nameEn: "Sump / underground tank",
    nameHi: "सम्प / भूमिगत टंकी",
    useEn: "Size a sump for a required capacity, with its excavation and wall concrete.",
    useHi: "ज़रूरी क्षमता के लिए सम्प का नाप, खुदाई और दीवार का कंक्रीट।",
    keywords: ["sump", "सम्प", "underground tank", "ug tank", "boring tank"],
    fields: [
      numField("capacity", "Required capacity", "ज़रूरी क्षमता", {
        default: 5000,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
      dim("depth", "Depth available", "उपलब्ध गहराई", { default: 6 }),
      numField("ratio", "Length : width ratio", "लंबाई : चौड़ाई अनुपात", { default: 1.5 }),
      thick("wall", "Wall thickness", "दीवार की मोटाई", { default: 150 }),
      thick("freeboard", "Freeboard", "फ्रीबोर्ड", { default: 300 }),
    ],
    compute: (v) => {
      const depth = Math.max(num(v, "depth") - num(v, "freeboard"), 0.01);
      const plan = num(v, "capacity") / M3_L / depth;
      const r = num(v, "ratio") || 1;
      const width = Math.sqrt(plan / r);
      const length = width * r;
      const wall = num(v, "wall");
      const outerL = length + 2 * wall;
      const outerW = width + 2 * wall;
      const outerD = num(v, "depth") + wall;
      const excavation = outerL * outerW * outerD;
      const wallConc = excavation - length * width * num(v, "depth");
      return {
        length,
        width,
        depth: num(v, "depth"),
        excavationM3: excavation,
        wallConcreteM3: Math.max(wallConc, 0),
        innerM3: plan * depth,
      };
    },
    outputs: [
      primaryOut("length", "Inside length", "अंदर की लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
      out("width", "Inside width", "अंदर की चौड़ाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      out("depth", "Depth", "गहराई", { unitEn: "m", unitHi: "मीटर", precision: 2, group: "main" }),
      out("excavationM3", "Excavation", "खुदाई", { unitEn: "m³", unitHi: "घन मीटर", precision: 2 }),
      out("wallConcreteM3", "Wall + base concrete", "दीवार + बेस कंक्रीट", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
    ],
    formula: [
      "plan area = capacity ÷ 1000 ÷ (depth − freeboard)",
      "width = √(plan ÷ ratio) · length = width × ratio",
    ],
    notesEn:
      "Wall concrete is the gross-minus-inside difference, so it includes the base slab — deduct the slab if you cast it separately.",
    notesHi:
      "दीवार का कंक्रीट बाहरी और अंदरूनी का अंतर है, इसलिए बेस स्लैब भी शामिल है — अलग से डालनी हो तो घटा लें।",
  },
  {
    id: "septic-tank",
    category: "water",
    nameEn: "Septic tank sizing",
    nameHi: "सेप्टिक टैंक का नाप",
    keywords: ["septic", "सेप्टिक", "soak pit", "sanitation", "is 2470"],
    fields: [
      count("users", "Number of users", "उपयोग करने वालों की संख्या", 10),
      numField("detention", "Detention period", "रुकने का समय", {
        default: 24,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      numField("cleaning", "Cleaning interval", "सफ़ाई का अंतराल", {
        default: 2,
        suffixEn: "years",
        suffixHi: "साल",
      }),
      numField("lpcd", "Sewage per person per day", "प्रति व्यक्ति प्रति दिन मैला", {
        default: 135,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
      dim("depth", "Liquid depth", "तरल की गहराई", { defaultUnit: "m", default: 1.5 }),
    ],
    compute: (v) => {
      const users = num(v, "users");
      const sewage = (users * num(v, "lpcd") * num(v, "detention")) / 24;
      // IS 2470: 30 litres of sludge per person per year.
      const sludge = users * 30 * num(v, "cleaning");
      const litres = sewage + sludge;
      const depth = num(v, "depth") || 1.5;
      const plan = litres / M3_L / depth;
      const width = Math.sqrt(plan / 3);
      return {
        litres,
        m3: litres / M3_L,
        sewage,
        sludge,
        length: width * 3,
        width,
        depth,
        soakPitDia: Math.max(1, Math.cbrt(litres / M3_L)),
      };
    },
    outputs: [
      primaryOut("litres", "Tank capacity", "टैंक की क्षमता", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("length", "Suggested length", "सुझाई लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      out("width", "Suggested width", "सुझाई चौड़ाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      out("depth", "Liquid depth", "तरल की गहराई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      out("sewage", "Sewage volume", "मैले का हिस्सा", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "check",
      }),
      out("sludge", "Sludge allowance", "गाद का हिस्सा", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "check",
      }),
      out("soakPitDia", "Soak pit diameter", "सोक पिट का व्यास", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
    ],
    formula: [
      "sewage = users × litre/person/day × detention ÷ 24",
      "sludge = users × 30 litre/year × cleaning years   (IS 2470)",
      "plan area = capacity ÷ 1000 ÷ liquid depth, at a 3:1 length:width",
    ],
    notesEn:
      "IS 2470 sizing. Add 300 mm freeboard above the liquid depth when you build it. Soak pit size depends on soil percolation — verify locally.",
    notesHi:
      "IS 2470 के अनुसार। बनाते समय तरल की गहराई से 300 मिमी ऊपर फ्रीबोर्ड रखें। सोक पिट का नाप मिट्टी के सोखने पर निर्भर है — स्थानीय जाँच करें।",
  },
  {
    id: "rainwater-harvesting",
    category: "water",
    nameEn: "Rainwater harvesting",
    nameHi: "वर्षा जल संचय",
    keywords: ["rainwater", "बारिश", "harvesting", "recharge", "roof water", "barish"],
    fields: [
      areaField("roof", "Roof area", "छत का क्षेत्रफल"),
      numField("rainfall", "Annual rainfall", "सालाना बारिश", {
        default: 400,
        suffixEn: "mm",
        suffixHi: "मिमी",
      }),
      numField("coeff", "Runoff coefficient", "बहाव गुणांक", {
        default: 0.85,
        helpEn: "RCC roof 0.85 · tiled 0.75 · unpaved 0.3",
        helpHi: "RCC छत 0.85 · खपरैल 0.75 · कच्ची ज़मीन 0.3",
      }),
      numField("storeDays", "Days to store", "कितने दिन का भंडारण", {
        default: 30,
        suffixEn: "days",
        suffixHi: "दिन",
      }),
    ],
    compute: (v) => {
      const litres = num(v, "roof") * num(v, "rainfall") * num(v, "coeff");
      const tank = (litres / 365) * num(v, "storeDays");
      return {
        litres,
        m3: litres / M3_L,
        tankLitres: tank,
        pitDia: Math.max(1, Math.cbrt(tank / M3_L)),
        tankersSaved: floorQty(litres / 5000),
      };
    },
    outputs: [
      primaryOut("litres", "Annual harvest", "सालाना संचय", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("tankLitres", "Recommended tank", "सुझाई टंकी", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "main",
      }),
      out("m3", "Annual harvest", "सालाना संचय", { unitEn: "m³", unitHi: "घन मीटर", precision: 1 }),
      out("pitDia", "Recharge pit size", "रिचार्ज पिट का नाप", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
      intOut("tankersSaved", "Tankers saved (5000 L)", "बचे टैंकर (5000 लीटर)", {
        unitEn: "nos",
        unitHi: "नग",
        group: "check",
      }),
    ],
    formula: ["litres = roof area (m²) × rainfall (mm) × runoff coefficient"],
    notesEn:
      "One millimetre of rain on one square metre is one litre — that is the whole formula. Jodhpur averages ~360 mm a year.",
    notesHi:
      "एक वर्ग मीटर पर एक मिमी बारिश = एक लीटर — पूरा सूत्र यही है। जोधपुर में औसत ~360 मिमी सालाना।",
  },
  {
    id: "water-demand",
    category: "water",
    nameEn: "Water supply demand",
    nameHi: "पानी की ज़रूरत",
    keywords: ["water demand", "lpcd", "supply", "pump", "storage"],
    fields: [
      count("people", "Number of occupants", "रहने वालों की संख्या", 5),
      select(
        "btype",
        "Building type",
        "इमारत का प्रकार",
        opts(
          ["residential", "Residential — 135 LPCD", "रिहायशी — 135 LPCD"],
          ["commercial", "Commercial — 45 LPCD", "व्यावसायिक — 45 LPCD"],
          ["industrial", "Industrial — 30 LPCD", "औद्योगिक — 30 LPCD"],
        ),
        "residential",
      ),
      days("storage", "Days of storage", "भंडारण के दिन", 1),
      numField("fillHours", "Pump filling time", "पंप भरने का समय", {
        default: 1,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
    ],
    compute: (v) => {
      const lpcd = { residential: 135, commercial: 45, industrial: 30 }[str(v, "btype")] ?? 135;
      const daily = num(v, "people") * lpcd;
      const tank = daily * num(v, "storage");
      const hours = num(v, "fillHours") || 1;
      return {
        daily,
        tank,
        // Two-thirds overhead, one-third underground is the usual split.
        overhead: tank / 3,
        underground: (tank * 2) / 3,
        pumpLpm: tank / (hours * 60),
      };
    },
    outputs: [
      primaryOut("daily", "Daily demand", "रोज़ की ज़रूरत", {
        unitEn: "litre/day",
        unitHi: "लीटर/दिन",
        precision: 0,
      }),
      out("tank", "Storage needed", "भंडारण चाहिए", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "main",
      }),
      out("overhead", "Overhead tank", "ऊपर की टंकी", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("underground", "Underground sump", "नीचे का सम्प", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("pumpLpm", "Pump capacity", "पंप की क्षमता", {
        unitEn: "litre/min",
        unitHi: "लीटर/मिनट",
        precision: 0,
        group: "check",
      }),
    ],
    formula: [
      "daily = occupants × LPCD",
      "storage = daily × days",
      "pump = storage ÷ filling minutes",
    ],
    notesEn:
      "CPHEEO figures. The 1/3 overhead : 2/3 underground split is the common Indian practice, not a rule.",
    notesHi: "CPHEEO के आँकड़े। 1/3 ऊपर : 2/3 नीचे का बँटवारा भारत में आम चलन है, नियम नहीं।",
  },
  {
    id: "pipe-volume",
    category: "water",
    nameEn: "Pipe volume & length",
    nameHi: "पाइप का घनफल और लंबाई",
    keywords: ["pipe", "पाइप", "plumbing", "cpvc", "pvc", "volume"],
    fields: [
      thick("dia", "Inside diameter", "अंदर का व्यास", { default: 50 }),
      dim("length", "Length", "लंबाई", { defaultUnit: "m", default: 10 }),
      numField("stdLen", "Standard pipe length", "बनी-बनाई पाइप की लंबाई", {
        default: 3,
        suffixEn: "m",
        suffixHi: "मीटर",
      }),
      rate("rateM", "Rate per metre", "रेट प्रति मीटर", { suffixEn: "₹/m", suffixHi: "₹/मीटर" }),
    ],
    compute: (v) => {
      const r = num(v, "dia") / 2;
      const m3 = Math.PI * r * r * num(v, "length");
      const std = num(v, "stdLen");
      return {
        litres: m3 * M3_L,
        m3,
        waterKg: m3 * 1000,
        pieces: std > 0 ? ceilQty(num(v, "length") / std) : 0,
        cost: num(v, "length") * num(v, "rateM"),
      };
    },
    outputs: [
      primaryOut("litres", "Volume held", "कितना पानी", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 2,
      }),
      out("waterKg", "Weight of water", "पानी का वज़न", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 1,
      }),
      intOut("pieces", "Pipe pieces", "पाइप के टुकड़े", { unitEn: "nos", unitHi: "नग", group: "main" }),
      moneyOut("cost", "Pipe cost", "पाइप का खर्चा"),
    ],
    formula: ["volume = π × (inside dia ÷ 2)² × length"],
    notesEn:
      "Use the INSIDE diameter — a 50 mm pipe is named by its outside size and holds less than 50 mm suggests.",
    notesHi: "अंदर का व्यास लें — 50 मिमी पाइप का नाम बाहर के नाप से है, अंदर उससे कम होता है।",
  },
  {
    id: "sewerage-slope",
    category: "water",
    nameEn: "Sewer line slope",
    nameHi: "सीवर लाइन की ढलान",
    keywords: ["sewer", "सीवर", "slope", "ढलान", "invert", "drain", "gradient"],
    fields: [
      thick("dia", "Pipe diameter", "पाइप का व्यास", { default: 150 }),
      dim("length", "Length of run", "लाइन की लंबाई", { defaultUnit: "m", default: 30 }),
      numField("startInvert", "Start invert level", "शुरू का इनवर्ट लेवल", {
        default: 100,
        suffixEn: "m",
        suffixHi: "मीटर",
      }),
      numField("endInvert", "End invert level", "अंत का इनवर्ट लेवल", {
        default: 99.7,
        suffixEn: "m",
        suffixHi: "मीटर",
      }),
      numField("manning", "Manning's n", "मैनिंग का n", { default: 0.013 }),
    ],
    compute: (v) => {
      const fall = num(v, "startInvert") - num(v, "endInvert");
      const L = num(v, "length") || 1;
      const slope = fall / L;
      const d = num(v, "dia");
      // Full-bore hydraulic radius = D/4; Manning velocity v = (1/n)·R^(2/3)·S^(1/2).
      const R = d / 4;
      const n = num(v, "manning") || 0.013;
      const velocity = slope > 0 ? (1 / n) * Math.pow(R, 2 / 3) * Math.sqrt(slope) : 0;
      return {
        fall,
        slopePct: slope * 100,
        oneInN: slope > 0 ? 1 / slope : 0,
        velocity,
        selfCleansing: velocity >= 0.6 ? 1 : 0,
      };
    },
    outputs: [
      primaryOut("oneInN", "Slope (1 in N)", "ढलान (1 : N)", { precision: 0 }),
      out("slopePct", "Slope", "ढलान", { unitEn: "%", unitHi: "%", precision: 2, group: "main" }),
      out("fall", "Fall over the run", "कुल गिरावट", { unitEn: "m", unitHi: "मीटर", precision: 3 }),
      out("velocity", "Flow velocity (full bore)", "बहाव की गति (पूरा भरा)", {
        unitEn: "m/s",
        unitHi: "मी/से",
        precision: 2,
        group: "check",
      }),
      intOut("selfCleansing", "Self-cleansing (1 = yes)", "खुद साफ़ होगी (1 = हाँ)", {
        group: "check",
      }),
    ],
    formula: [
      "slope = (start invert − end invert) ÷ length",
      "velocity = (1/n) × (D/4)^(2/3) × √slope   [Manning]",
    ],
    notesEn:
      "Minimum self-cleansing velocity is 0.6 m/s. Below that, solids settle and the line blocks.",
    notesHi:
      "खुद साफ़ होने के लिए कम-से-कम 0.6 मी/से गति चाहिए। इससे कम पर गंदगी बैठ जाती है और लाइन जाम होती है।",
    warn: (v) =>
      num(v, "startInvert") <= num(v, "endInvert")
        ? {
            en: "The end invert is not below the start — sewage will not flow.",
            hi: "अंत का लेवल शुरू से नीचे नहीं है — बहाव नहीं होगा।",
          }
        : null,
  },
  {
    id: "swimming-pool",
    category: "water",
    nameEn: "Swimming pool",
    nameHi: "स्विमिंग पूल",
    keywords: ["pool", "पूल", "swimming", "water body"],
    fields: [
      dim("length", "Length", "लंबाई", { default: 30 }),
      dim("width", "Width", "चौड़ाई", { default: 15 }),
      dim("shallow", "Shallow depth", "कम गहराई", { default: 3 }),
      dim("deep", "Deep depth", "ज़्यादा गहराई", { default: 6 }),
      thick("wall", "Wall thickness", "दीवार की मोटाई", { default: 200 }),
      toggle("tiles", "Tiled finish", "टाइल की फिनिश", "yes"),
    ],
    compute: (v) => {
      const L = num(v, "length");
      const W = num(v, "width");
      const avg = (num(v, "shallow") + num(v, "deep")) / 2;
      const water = L * W * avg;
      const wall = num(v, "wall");
      const excavation = (L + 2 * wall) * (W + 2 * wall) * (num(v, "deep") + wall);
      const wallArea = 2 * (L + W) * avg;
      const tileArea = flag(v, "tiles") ? wallArea + L * W : 0;
      return {
        litres: water * M3_L,
        waterM3: water,
        excavationM3: excavation,
        concreteM3: Math.max(excavation - water, 0),
        tileAreaM2: tileArea,
      };
    },
    outputs: [
      primaryOut("litres", "Water capacity", "पानी की क्षमता", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("waterM3", "Water volume", "पानी का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("excavationM3", "Excavation", "खुदाई", { unitEn: "m³", unitHi: "घन मीटर", precision: 2 }),
      out("concreteM3", "Wall + base concrete", "दीवार + बेस कंक्रीट", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("tileAreaM2", "Tile area", "टाइल का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 1,
        showIf: (_v, o) => (o.tileAreaM2 ?? 0) > 0,
      }),
    ],
    formula: ["water = L × W × average depth", "average depth = (shallow + deep) ÷ 2"],
    notesEn:
      "A linear slope from shallow to deep is assumed. Run the tile area through the flooring calculator for boxes and adhesive.",
    notesHi:
      "कम से ज़्यादा गहराई तक सीधी ढलान मानी गई है। टाइल के बॉक्स और एडहेसिव के लिए फर्श टाइल कैलकुलेटर में क्षेत्रफल डालें।",
  },
];
