/**
 * H. ROOF & STRUCTURE — pitched roofs, sheeting, shuttering, scaffolding, trusses.
 *
 * The recurring trap: a PITCHED roof's area is bigger than its plan area, and the
 * ratio is the slope factor √(rise² + run²)/run. Ordering sheets against the plan
 * area is a mistake that shows up only when the last row cannot be covered.
 */
import { ceilQty, toSqft } from "../constants";
import { num, str, type Calculator } from "../types";
import {
  areaField,
  count,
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
  wastage,
} from "./shared";

export const ROOF: Calculator[] = [
  {
    id: "roof-area-pitch",
    category: "roof",
    nameEn: "Roof area & pitch",
    nameHi: "छत का क्षेत्रफल और ढलान",
    useEn: "True sloping area of a pitched roof, plus rafter and ridge lengths.",
    useHi: "ढलान वाली छत का असली क्षेत्रफल, राफ्टर और रिज की लंबाई।",
    keywords: ["roof", "छत", "pitch", "ढलान", "slope", "rafter", "ridge", "gable"],
    fields: [
      dim("length", "Base length", "आधार की लंबाई"),
      dim("width", "Base width", "आधार की चौड़ाई"),
      select(
        "pmode",
        "Pitch given as",
        "ढलान किस रूप में",
        opts(
          ["ratio", "Ratio (rise : 12)", "अनुपात (rise : 12)"],
          ["angle", "Angle", "कोण"],
          ["rise", "Total rise", "कुल ऊंचाई"],
        ),
        "ratio",
      ),
      numField("riseIn12", "Rise per 12", "12 पर rise", {
        default: 4,
        showIf: (v) => str(v, "pmode") === "ratio",
      }),
      numField("angle", "Angle", "कोण", {
        default: 30,
        suffixEn: "°",
        suffixHi: "°",
        showIf: (v) => str(v, "pmode") === "angle",
      }),
      dim("rise", "Total rise", "कुल ऊंचाई", { showIf: (v) => str(v, "pmode") === "rise" }),
      dim("overhang", "Overhang", "छज्जा", { default: 0 }),
    ],
    compute: (v) => {
      // A gable roof: the run is HALF the width.
      const run = num(v, "width") / 2;
      const mode = str(v, "pmode");
      const rise =
        mode === "ratio"
          ? (run * num(v, "riseIn12")) / 12
          : mode === "angle"
            ? run * Math.tan((num(v, "angle") * Math.PI) / 180)
            : num(v, "rise");
      const slopeLen = Math.sqrt(rise * rise + run * run);
      const factor = run > 0 ? slopeLen / run : 1;
      const planArea =
        (num(v, "length") + 2 * num(v, "overhang")) * (num(v, "width") + 2 * num(v, "overhang"));
      const roofArea = planArea * factor;
      return {
        roofAreaM2: roofArea,
        roofAreaSqft: toSqft(roofArea),
        planAreaSqft: toSqft(planArea),
        slopeLen: slopeLen + num(v, "overhang"),
        factor,
        angleDeg: run > 0 ? (Math.atan(rise / run) * 180) / Math.PI : 0,
        rise,
        ridgeLen: num(v, "length") + 2 * num(v, "overhang"),
      };
    },
    outputs: [
      primaryOut("roofAreaSqft", "Roof area", "छत का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
      }),
      out("roofAreaM2", "Roof area", "छत का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "main",
      }),
      out("slopeLen", "Rafter length", "राफ्टर की लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
      out("ridgeLen", "Ridge length", "रिज की लंबाई", { unitEn: "m", unitHi: "मीटर", precision: 2 }),
      out("angleDeg", "Pitch angle", "ढलान का कोण", {
        unitEn: "°",
        unitHi: "°",
        precision: 1,
        group: "check",
      }),
      out("factor", "Slope factor", "ढलान फैक्टर", { precision: 3, group: "check" }),
      out("planAreaSqft", "Plan area", "नक़्शे का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "check",
      }),
    ],
    formula: [
      "run = width ÷ 2",
      "slope factor = √(rise² + run²) ÷ run",
      "roof area = plan area × slope factor",
    ],
    notesEn:
      "Assumes a two-sided (gable) roof, so the run is half the width. A single-slope shed roof uses the full width as the run.",
    notesHi:
      "दो ढलान वाली (गैबल) छत मानी गई है, इसलिए run चौड़ाई का आधा है। एक ढलान वाली शेड छत में पूरी चौड़ाई run होती है।",
  },
  {
    id: "roof-sheets",
    category: "roof",
    nameEn: "Roofing sheets",
    nameHi: "छत की चादर",
    keywords: [
      "sheet",
      "चादर",
      "gi sheet",
      "tin",
      "टीन",
      "purlin",
      "colour coated",
      "polycarbonate",
    ],
    fields: [
      areaField("area", "Roof area", "छत का क्षेत्रफल"),
      select(
        "stype",
        "Sheet type",
        "चादर का प्रकार",
        opts(
          ["gi", "GI", "जी.आई."],
          ["colour", "Colour coated", "कलर कोटेड"],
          ["poly", "Polycarbonate", "पॉलीकार्बोनेट"],
        ),
        "colour",
      ),
      dim("sheetL", "Sheet length", "चादर की लंबाई", { defaultUnit: "m", default: 3 }),
      dim("sheetW", "Effective sheet width", "चादर की असरदार चौड़ाई", {
        defaultUnit: "m",
        default: 1,
      }),
      dim("overlap", "Side overlap", "साइड ओवरलैप", { defaultUnit: "mm", default: 100 }),
      thick("purlinSp", "Purlin spacing", "पर्लिन की दूरी", { default: 1200 }),
      wastage(5),
      rate("sheetRate", "Rate per sheet", "रेट प्रति चादर"),
    ],
    compute: (v) => {
      const effW = Math.max(num(v, "sheetW") - num(v, "overlap"), 0.01);
      const perSheet = effW * num(v, "sheetL");
      const area = num(v, "area") * (1 + num(v, "wastage") / 100);
      const sheets = ceilQty(area / perSheet);
      const sp = num(v, "purlinSp");
      const purlinM = sp > 0 ? num(v, "area") / sp : 0;
      return {
        sheets,
        purlinRunFt: purlinM / 0.3048,
        screws: ceilQty(sheets * 12),
        ridgeCaps: ceilQty(Math.sqrt(num(v, "area")) / num(v, "sheetL")),
        cost: sheets * num(v, "sheetRate"),
      };
    },
    outputs: [
      primaryOut("sheets", "Sheets", "चादर", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("purlinRunFt", "Purlins", "पर्लिन", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 0,
      }),
      intOut("screws", "Self-drilling screws", "स्क्रू", { unitEn: "nos", unitHi: "नग" }),
      intOut("ridgeCaps", "Ridge caps", "रिज कैप", { unitEn: "nos", unitHi: "नग" }),
      moneyOut("cost", "Sheet cost", "चादर का खर्चा"),
    ],
    formula: [
      "effective sheet area = (width − overlap) × length",
      "sheets = ⌈roof area × (1 + wastage) ÷ effective area⌉",
    ],
    notesEn: "Use the SLOPING roof area here, not the plan area — the pitch calculator gives it.",
    notesHi: "यहाँ ढलान वाला क्षेत्रफल डालें, नक़्शे वाला नहीं — ढलान कैलकुलेटर से मिल जाएगा।",
  },
  {
    id: "shuttering",
    category: "roof",
    nameEn: "Shuttering / formwork",
    nameHi: "शटरिंग / फॉर्मवर्क",
    useEn: "Contact area of formwork, and what it costs per use.",
    useHi: "शटरिंग का संपर्क क्षेत्रफल और प्रति उपयोग खर्चा।",
    keywords: ["shuttering", "शटरिंग", "formwork", "plywood", "centering", "props", "jack"],
    fields: [
      select(
        "member",
        "Member",
        "हिस्सा",
        opts(
          ["slab", "Slab", "स्लैब"],
          ["beam", "Beam", "बीम"],
          ["column", "Column", "कॉलम"],
          ["footing", "Footing", "फुटिंग"],
          ["wall", "Wall", "दीवार"],
        ),
        "slab",
      ),
      dim("a", "Length", "लंबाई"),
      dim("b", "Width", "चौड़ाई", { defaultUnit: "in" }),
      dim("c", "Depth / height", "गहराई / ऊंचाई", { defaultUnit: "in" }),
      count("nos", "Number", "संख्या", 1),
      count("reuse", "Repetitions", "कितनी बार इस्तेमाल", 4),
      rate("plyRate", "Plywood sheet rate", "प्लाईवुड शीट का रेट"),
    ],
    compute: (v) => {
      const a = num(v, "a");
      const b = num(v, "b");
      const c = num(v, "c");
      const n = num(v, "nos");
      const member = str(v, "member");
      // Contact area = the faces the concrete actually touches.
      const per =
        member === "slab"
          ? a * b + 2 * (a + b) * c
          : member === "beam"
            ? a * b + 2 * a * c
            : member === "column"
              ? 2 * (b + c) * a
              : member === "wall"
                ? 2 * a * c
                : 2 * (a + b) * c;
      const areaM2 = per * n;
      // 8×4 ft plywood = 2.97 m²; props at roughly one per m² of slab.
      const sheets = ceilQty(areaM2 / 2.97 / Math.max(num(v, "reuse"), 1));
      return {
        areaM2,
        areaSqft: toSqft(areaM2),
        sheets,
        props: member === "slab" ? ceilQty(a * b * n) : 0,
        battensRunFt: (areaM2 * 3) / 0.3048,
        cost: sheets * num(v, "plyRate"),
        costPerUse: num(v, "reuse") > 0 ? (sheets * num(v, "plyRate")) / num(v, "reuse") : 0,
      };
    },
    outputs: [
      primaryOut("areaSqft", "Shuttering area", "शटरिंग का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
      }),
      out("areaM2", "Shuttering area", "शटरिंग का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "main",
      }),
      intOut("sheets", "Plywood sheets (8×4)", "प्लाईवुड शीट (8×4)", { unitEn: "nos", unitHi: "नग" }),
      intOut("props", "Props / jacks", "प्रॉप / जैक", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.props ?? 0) > 0,
      }),
      out("battensRunFt", "Battens", "बत्ती / बल्ली", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 0,
      }),
      moneyOut("cost", "Plywood cost", "प्लाईवुड का खर्चा"),
      moneyOut("costPerUse", "Cost per use", "प्रति उपयोग खर्चा"),
    ],
    formula: [
      "slab: L×W + 2(L+W)×depth · beam: L×W + 2×L×depth",
      "column: 2(W+D)×height · wall: 2×L×height · footing: 2(L+W)×depth",
      "sheets = ⌈area ÷ 2.97 m² ÷ repetitions⌉",
    ],
    notesEn:
      "Shuttering is measured as CONTACT area — the faces touching concrete, not the member volume.",
    notesHi: "शटरिंग संपर्क क्षेत्रफल में नापी जाती है — जो सतह कंक्रीट से छूती है, हिस्से का घनफल नहीं।",
  },
  {
    id: "scaffolding",
    category: "roof",
    nameEn: "Scaffolding",
    nameHi: "मचान / स्कैफोल्डिंग",
    keywords: ["scaffolding", "मचान", "machan", "standards", "ledgers", "planks"],
    fields: [
      dim("height", "Building height", "इमारत की ऊंचाई", { default: 30 }),
      dim("perimeter", "Perimeter", "परिधि", { default: 120 }),
      dim("bay", "Bay length", "बे की लंबाई", { defaultUnit: "m", default: 2 }),
      dim("lift", "Lift height", "लिफ्ट की ऊंचाई", { defaultUnit: "m", default: 2 }),
      rate("rateMonth", "Rent per piece per month", "किराया प्रति नग प्रति माह"),
    ],
    compute: (v) => {
      const bays = num(v, "bay") > 0 ? ceilQty(num(v, "perimeter") / num(v, "bay")) : 0;
      const lifts = num(v, "lift") > 0 ? ceilQty(num(v, "height") / num(v, "lift")) : 0;
      const standards = bays * 2;
      const ledgers = bays * lifts * 2;
      const braces = bays * lifts;
      const planks = bays * lifts;
      const total = standards + ledgers + braces + planks;
      return {
        bays,
        lifts,
        standards,
        ledgers,
        braces,
        planks,
        total,
        cost: total * num(v, "rateMonth"),
      };
    },
    outputs: [
      primaryOut("total", "Total pieces", "कुल नग", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("standards", "Standards (verticals)", "खड़े पाइप", { unitEn: "nos", unitHi: "नग" }),
      intOut("ledgers", "Ledgers (horizontals)", "आड़े पाइप", { unitEn: "nos", unitHi: "नग" }),
      intOut("braces", "Braces", "ब्रेस", { unitEn: "nos", unitHi: "नग" }),
      intOut("planks", "Planks", "पटरे", { unitEn: "nos", unitHi: "नग" }),
      intOut("bays", "Bays", "बे", { unitEn: "nos", unitHi: "नग", group: "check" }),
      intOut("lifts", "Lifts", "लिफ्ट", { unitEn: "nos", unitHi: "नग", group: "check" }),
      moneyOut("cost", "Monthly rent", "महीने का किराया"),
    ],
    formula: [
      "bays = ⌈perimeter ÷ bay length⌉",
      "lifts = ⌈height ÷ lift height⌉",
      "ledgers = bays × lifts × 2",
    ],
    notesEn:
      "A single-row façade scaffold. A double-row or a birdcage over an area needs roughly twice this.",
    notesHi: "एक कतार का मचान माना गया है। दो कतार या पूरे क्षेत्र में मचान बाँधने पर लगभग दुगुना लगेगा।",
  },
  {
    id: "truss",
    category: "roof",
    nameEn: "Steel truss",
    nameHi: "स्टील ट्रस",
    keywords: ["truss", "ट्रस", "shed", "industrial roof", "howe", "pratt"],
    fields: [
      dim("span", "Span", "स्पैन", { defaultUnit: "m", default: 12 }),
      numField("riseIn12", "Pitch (rise per 12)", "ढलान (12 पर rise)", { default: 4 }),
      count("nos", "Number of trusses", "ट्रस की संख्या", 5),
      count("panels", "Panels per slope", "हर ढलान में पैनल", 4),
      numField("kgPerM", "Section weight", "सेक्शन का वज़न", {
        default: 8,
        suffixEn: "kg/m",
        suffixHi: "किग्रा/मी",
      }),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const span = num(v, "span");
      const run = span / 2;
      const rise = (run * num(v, "riseIn12")) / 12;
      const rafter = Math.sqrt(run * run + rise * rise);
      const panels = num(v, "panels");
      // Bottom chord + two rafters + verticals + diagonals per panel point.
      const verticals = (rise / 2) * panels * 2;
      const diagonals = Math.sqrt(Math.pow(run / panels, 2) + Math.pow(rise / 2, 2)) * panels * 2;
      const perTruss = span + 2 * rafter + verticals + diagonals;
      const total = perTruss * num(v, "nos");
      const kg = total * num(v, "kgPerM");
      return {
        perTrussM: perTruss,
        totalM: total,
        kg,
        tonne: kg / 1000,
        rise,
        rafter,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Steel weight", "स्टील का वज़न", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 0,
      }),
      out("tonne", "Steel weight", "स्टील का वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      out("perTrussM", "Member length per truss", "एक ट्रस की कुल लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
      out("totalM", "Total member length", "कुल लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
      }),
      out("rafter", "Rafter length", "राफ्टर की लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "check",
      }),
      out("rise", "Rise at centre", "बीच की ऊंचाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "check",
      }),
      moneyOut("cost", "Truss steel cost", "ट्रस स्टील का खर्चा"),
    ],
    formula: [
      "rafter = √(span/2)² + rise²",
      "members = bottom chord + 2 rafters + verticals + diagonals",
      "weight = total length × section kg/m",
    ],
    notesEn:
      "A quantity estimate for a symmetric Howe/Pratt truss — NOT a structural design. Sections must come from a designer.",
    notesHi: "यह सममित Howe/Pratt ट्रस का मात्रा अनुमान है — डिज़ाइन नहीं। सेक्शन डिज़ाइनर से ही लें।",
  },
  {
    id: "plywood-sheet",
    category: "roof",
    nameEn: "Plywood sheets",
    nameHi: "प्लाईवुड शीट",
    keywords: ["plywood", "प्लाई", "sheet", "board", "8x4"],
    fields: [
      areaField("area", "Area to cover", "ढकने का क्षेत्रफल"),
      dim("sheetL", "Sheet length", "शीट की लंबाई", { default: 8 }),
      dim("sheetW", "Sheet width", "शीट की चौड़ाई", { default: 4 }),
      wastage(10),
      rate("sheetRate", "Rate per sheet", "रेट प्रति शीट"),
    ],
    compute: (v) => {
      const per = num(v, "sheetL") * num(v, "sheetW");
      const need = num(v, "area") * (1 + num(v, "wastage") / 100);
      const sheets = per > 0 ? ceilQty(need / per) : 0;
      return { sheets, perSheetM2: per, cost: sheets * num(v, "sheetRate") };
    },
    outputs: [
      primaryOut("sheets", "Sheets", "शीट", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("perSheetM2", "Area per sheet", "एक शीट का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "check",
      }),
      moneyOut("cost", "Plywood cost", "प्लाईवुड का खर्चा"),
    ],
    formula: ["sheets = ⌈area × (1 + wastage) ÷ sheet area⌉"],
    notesEn:
      "A standard sheet is 8 × 4 ft = 2.97 m². Cutting losses on odd shapes go well past 10%.",
    notesHi: "मानक शीट 8 × 4 फुट = 2.97 वर्ग मीटर। टेढ़े आकार में कटाई का नुकसान 10% से काफ़ी ज़्यादा जाता है।",
  },
  {
    id: "precast-boundary-wall",
    category: "roof",
    nameEn: "Precast boundary wall",
    nameHi: "प्रीकास्ट चारदीवारी",
    keywords: ["boundary wall", "चारदीवारी", "precast", "compound wall", "panel", "post"],
    fields: [
      dim("length", "Wall length", "दीवार की लंबाई", { default: 100 }),
      dim("height", "Wall height", "दीवार की ऊंचाई", { default: 6 }),
      dim("panelH", "Panel height", "पैनल की ऊंचाई", { defaultUnit: "mm", default: 300 }),
      dim("postSp", "Post spacing", "पोस्ट की दूरी", { defaultUnit: "m", default: 2 }),
      dim("footing", "Post footing size", "पोस्ट की फुटिंग", { defaultUnit: "mm", default: 300 }),
      dim("footingD", "Footing depth", "फुटिंग की गहराई", { defaultUnit: "mm", default: 600 }),
      rate("panelRate", "Rate per panel", "रेट प्रति पैनल"),
      rate("postRate", "Rate per post", "रेट प्रति पोस्ट"),
    ],
    compute: (v) => {
      const posts = num(v, "postSp") > 0 ? ceilQty(num(v, "length") / num(v, "postSp")) + 1 : 0;
      const rowsPerBay = num(v, "panelH") > 0 ? ceilQty(num(v, "height") / num(v, "panelH")) : 0;
      const bays = Math.max(posts - 1, 0);
      const panels = bays * rowsPerBay;
      const f = num(v, "footing");
      const concrete = posts * f * f * num(v, "footingD");
      return {
        panels,
        posts,
        bays,
        rowsPerBay,
        concreteM3: concrete,
        cost: panels * num(v, "panelRate") + posts * num(v, "postRate"),
      };
    },
    outputs: [
      primaryOut("panels", "Panels", "पैनल", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("posts", "Posts", "पोस्ट", { unitEn: "nos", unitHi: "नग", group: "main" }),
      intOut("rowsPerBay", "Panel rows per bay", "हर बे में पैनल की कतार", {
        unitEn: "nos",
        unitHi: "नग",
        group: "check",
      }),
      out("concreteM3", "Footing concrete", "फुटिंग का कंक्रीट", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      moneyOut("cost", "Wall cost", "दीवार का खर्चा"),
    ],
    formula: ["posts = ⌈length ÷ spacing⌉ + 1", "panels = (posts − 1) × ⌈height ÷ panel height⌉"],
    notesEn: "Gate openings are not deducted — subtract those bays yourself.",
    notesHi: "गेट की जगह नहीं घटाई गई — वे बे खुद घटा लें।",
  },
  {
    id: "baluster-railing",
    category: "roof",
    nameEn: "Baluster / railing",
    nameHi: "बैलस्टर / रेलिंग",
    keywords: ["railing", "रेलिंग", "baluster", "handrail", "grill", "balcony"],
    fields: [
      dim("run", "Run length", "लंबाई", { default: 30 }),
      dim("spacing", "Baluster spacing", "बैलस्टर की दूरी", { defaultUnit: "mm", default: 125 }),
      dim("height", "Railing height", "रेलिंग की ऊंचाई", { defaultUnit: "mm", default: 900 }),
      select(
        "material",
        "Material",
        "सामान",
        opts(
          ["ms", "MS steel", "एम.एस. स्टील"],
          ["ss", "Stainless steel", "स्टेनलेस स्टील"],
          ["wood", "Wood", "लकड़ी"],
          ["glass", "Glass", "काँच"],
        ),
        "ms",
      ),
      rate("rateFt", "Rate per running ft", "रेट प्रति रनिंग फुट", {
        suffixEn: "₹/ft",
        suffixHi: "₹/फुट",
      }),
    ],
    compute: (v) => {
      const sp = num(v, "spacing");
      const balusters = sp > 0 ? ceilQty(num(v, "run") / sp) + 1 : 0;
      const runFt = num(v, "run") / 0.3048;
      return {
        balusters,
        handrailFt: runFt,
        balusterLenM: balusters * num(v, "height"),
        cost: runFt * num(v, "rateFt"),
      };
    },
    outputs: [
      primaryOut("balusters", "Balusters", "बैलस्टर", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("handrailFt", "Handrail", "हैंडरेल", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 1,
        group: "main",
      }),
      out("balusterLenM", "Total baluster length", "बैलस्टर की कुल लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 1,
        group: "check",
      }),
      moneyOut("cost", "Railing cost", "रेलिंग का खर्चा"),
    ],
    formula: ["balusters = ⌈run ÷ spacing⌉ + 1"],
    notesEn:
      "Building codes usually cap the gap at 125 mm so a child cannot pass through — check yours before widening it.",
    notesHi:
      "ज़्यादातर नियमों में खाली जगह 125 मिमी से ज़्यादा नहीं रखी जाती ताकि बच्चा न निकल सके — बढ़ाने से पहले जाँच लें।",
  },
];
