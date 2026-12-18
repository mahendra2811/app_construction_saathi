/**
 * D. FINISHES — tiles, paint, putty, false ceiling, waterproofing, stone, skirting.
 *
 * Finishes are where wastage stops being a rounding detail and becomes the answer:
 * a diagonal tile layout wastes 15% and a herringbone paver 8%, and a contractor who
 * orders the exact area is short by a box on the last day. So every calculator here
 * carries its own wastage default, stated in the note, and every countable output is
 * ceiled — you buy boxes, not fractions.
 */
import { CONST, ceilQty, floorQty, mixMaterials, mortarOf, toSqft } from "../constants";
import { flag, num, str, type Calculator, type Values } from "../types";
import {
  areaField,
  count,
  dim,
  intOut,
  moneyOut,
  mortarField,
  numField,
  opts,
  out,
  primaryOut,
  rate,
  select,
  thick,
  toggle,
  wastage,
} from "./shared";

/** "600x600" → face area in m². */
function tileArea(v: Values, key = "tile"): number {
  const k = str(v, key);
  if (k === "custom") return (num(v, "tileL") || 0) * (num(v, "tileW") || 0);
  const [l, w] = k.split("x").map((x) => Number(x) / 1000);
  return (l ?? 0) * (w ?? 0);
}

const TILE_SIZES = opts(
  ["300x300", "300×300 mm", "300×300 मिमी"],
  ["600x600", "600×600 mm", "600×600 मिमी"],
  ["800x800", "800×800 mm", "800×800 मिमी"],
  ["1200x600", "1200×600 mm", "1200×600 मिमी"],
  ["610x610", "2 × 2 ft", "2 × 2 फुट"],
  ["custom", "Custom", "अपना साइज़"],
);

const PAINT_TYPES = opts(
  ["distemper", "Distemper", "डिस्टेंपर"],
  ["emulsion", "Emulsion", "इमल्शन"],
  ["enamel", "Enamel", "एनामेल"],
  ["exterior", "Exterior", "बाहरी पेंट"],
);

/** sqft covered per litre per coat, by paint type. Editable on the form. */
const PAINT_COVERAGE: Record<string, number> = {
  distemper: 160,
  emulsion: 130,
  enamel: 150,
  exterior: 110,
};

export const FINISHES: Calculator[] = [
  {
    id: "flooring-tiles",
    category: "finishes",
    nameEn: "Floor tiles",
    nameHi: "फर्श की टाइल",
    useEn: "Tiles, boxes, adhesive, grout and skirting for a floor.",
    useHi: "फर्श के लिए टाइल, बॉक्स, एडहेसिव, ग्राउट और स्कर्टिंग।",
    keywords: ["tile", "टाइल", "flooring", "farsh", "फर्श", "vitrified", "box"],
    fields: [
      areaField("area", "Floor area", "फर्श का क्षेत्रफल"),
      select("tile", "Tile size", "टाइल का साइज़", TILE_SIZES, "600x600"),
      thick("tileL", "Tile length", "टाइल की लंबाई", {
        default: 600,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      thick("tileW", "Tile width", "टाइल की चौड़ाई", {
        default: 600,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      count("perBox", "Tiles per box", "एक बॉक्स में टाइल", 4),
      wastage(10),
      select(
        "bed",
        "Laid on",
        "किस पर बिछेगी",
        opts(
          ["adhesive", "Tile adhesive", "टाइल एडहेसिव"],
          ["mortar", "Cement mortar bed", "सीमेंट मसाला बेड"],
        ),
        "adhesive",
      ),
      mortarField("1:4"),
      thick("bedThk", "Mortar bed thickness", "मसाला बेड की मोटाई", {
        default: 25,
        showIf: (v) => str(v, "bed") === "mortar",
      }),
      dim("skirtH", "Skirting height", "स्कर्टिंग की ऊंचाई", { defaultUnit: "mm", default: 100 }),
      dim("perimeter", "Room perimeter (for skirting)", "कमरे की परिधि (स्कर्टिंग के लिए)", {
        default: 0,
      }),
      rate("tileRate", "Rate per sqft", "रेट प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
    ],
    compute: (v) => {
      const area = num(v, "area");
      const face = tileArea(v);
      const tiles = face > 0 ? ceilQty((area / face) * (1 + num(v, "wastage") / 100)) : 0;
      const perBox = num(v, "perBox");
      const boxes = perBox > 0 ? ceilQty(tiles / perBox) : 0;
      const adhesiveBags = str(v, "bed") === "adhesive" ? ceilQty((area * 4.5) / 20) : 0;
      const bedWet = str(v, "bed") === "mortar" ? area * num(v, "bedThk") : 0;
      const r = mortarOf(str(v, "ratio"));
      const m = mixMaterials(bedWet * CONST.DRY_WET_MORTAR, r.c, r.s, 0);
      const skirtRun = num(v, "perimeter");
      const skirtArea = skirtRun * num(v, "skirtH");
      const skirtPieces = face > 0 && skirtRun > 0 ? ceilQty(skirtArea / face) : 0;
      return {
        tiles,
        boxes,
        adhesiveBags,
        cementBags: bedWet > 0 ? m.cementBags : 0,
        sandCft: bedWet > 0 ? m.sandCft : 0,
        groutKg: ceilQty(area * 0.5),
        skirtRunFt: skirtRun / 0.3048,
        skirtPieces,
        cost: toSqft(area) * num(v, "tileRate"),
      };
    },
    outputs: [
      primaryOut("tiles", "Tiles needed", "ज़रूरी टाइल", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("boxes", "Boxes", "बॉक्स", { unitEn: "boxes", unitHi: "बॉक्स", group: "main" }),
      intOut("adhesiveBags", "Tile adhesive", "टाइल एडहेसिव", {
        unitEn: "20 kg bags",
        unitHi: "20 किलो बोरी",
        showIf: (_v, o) => (o.adhesiveBags ?? 0) > 0,
      }),
      intOut("cementBags", "Cement (bed)", "सीमेंट (बेड)", {
        unitEn: "bags",
        unitHi: "बोरी",
        showIf: (_v, o) => (o.cementBags ?? 0) > 0,
      }),
      out("sandCft", "Sand (bed)", "रेत (बेड)", {
        unitEn: "cft",
        unitHi: "घन फुट",
        precision: 1,
        showIf: (_v, o) => (o.sandCft ?? 0) > 0,
      }),
      intOut("groutKg", "Grout", "ग्राउट", { unitEn: "kg", unitHi: "किलो" }),
      out("skirtRunFt", "Skirting", "स्कर्टिंग", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 1,
        showIf: (_v, o) => (o.skirtRunFt ?? 0) > 0,
      }),
      intOut("skirtPieces", "Skirting pieces", "स्कर्टिंग के टुकड़े", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.skirtPieces ?? 0) > 0,
      }),
      moneyOut("cost", "Tile cost", "टाइल का खर्चा"),
    ],
    formula: [
      "tiles = ⌈area ÷ tile face area × (1 + wastage)⌉",
      "boxes = ⌈tiles ÷ tiles per box⌉",
      "adhesive ≈ 4.5 kg/m² · grout ≈ 0.5 kg/m²",
    ],
    notesEn:
      "10% wastage suits a straight layout — raise it to 15% for a diagonal or a room with many cuts.",
    notesHi: "सीधी बिछाई के लिए 10% बर्बादी ठीक है — तिरछी बिछाई या ज़्यादा कटाई वाले कमरे में 15% कर लें।",
  },
  {
    id: "wall-tiles",
    category: "finishes",
    nameEn: "Wall tiles / dado",
    nameHi: "दीवार की टाइल / डेडो",
    keywords: ["dado", "डेडो", "wall tile", "bathroom", "kitchen tile"],
    fields: [
      dim("length", "Wall run", "दीवार की लंबाई"),
      dim("dado", "Dado height", "डेडो की ऊंचाई", { default: 7 }),
      select("tile", "Tile size", "टाइल का साइज़", TILE_SIZES, "300x300"),
      thick("tileL", "Tile length", "टाइल की लंबाई", {
        default: 300,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      thick("tileW", "Tile width", "टाइल की चौड़ाई", {
        default: 300,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      count("perBox", "Tiles per box", "एक बॉक्स में टाइल", 12),
      areaField("openings", "Openings to deduct", "घटाने के लिए जगह", { default: 0 }),
      wastage(10),
      rate("tileRate", "Rate per sqft", "रेट प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
    ],
    compute: (v) => {
      const area = Math.max(num(v, "length") * num(v, "dado") - num(v, "openings"), 0);
      const face = tileArea(v);
      const tiles = face > 0 ? ceilQty((area / face) * (1 + num(v, "wastage") / 100)) : 0;
      const perBox = num(v, "perBox");
      return {
        areaM2: area,
        areaSqft: toSqft(area),
        tiles,
        boxes: perBox > 0 ? ceilQty(tiles / perBox) : 0,
        adhesiveBags: ceilQty((area * 4.5) / 20),
        groutKg: ceilQty(area * 0.5),
        cost: toSqft(area) * num(v, "tileRate"),
      };
    },
    outputs: [
      primaryOut("tiles", "Tiles needed", "ज़रूरी टाइल", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("boxes", "Boxes", "बॉक्स", { unitEn: "boxes", unitHi: "बॉक्स", group: "main" }),
      out("areaSqft", "Tiled area", "टाइल का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "check",
      }),
      intOut("adhesiveBags", "Tile adhesive", "टाइल एडहेसिव", {
        unitEn: "20 kg bags",
        unitHi: "20 किलो बोरी",
      }),
      intOut("groutKg", "Grout", "ग्राउट", { unitEn: "kg", unitHi: "किलो" }),
      moneyOut("cost", "Tile cost", "टाइल का खर्चा"),
    ],
    formula: ["area = run × dado height − openings", "tiles = ⌈area ÷ tile face × (1 + wastage)⌉"],
    notesEn:
      "Wall tiling wastes more than flooring around taps and corners — 10% is a floor, not a ceiling.",
    notesHi: "नल और कोनों के आसपास दीवार की टाइल ज़्यादा टूटती है — 10% कम-से-कम है, ज़्यादा भी लग सकता है।",
  },
  {
    id: "paint",
    category: "finishes",
    nameEn: "Paint",
    nameHi: "पेंट",
    useEn: "Litres of paint, primer and putty for a wall or ceiling.",
    useHi: "दीवार या छत के लिए पेंट, प्राइमर और पुट्टी।",
    keywords: ["paint", "पेंट", "rang", "रंग", "emulsion", "distemper", "primer", "putty"],
    fields: [
      areaField("area", "Area to paint", "पेंट का क्षेत्रफल"),
      select("ptype", "Paint type", "पेंट का प्रकार", PAINT_TYPES, "emulsion"),
      select(
        "surface",
        "Surface",
        "सतह",
        opts(["new", "New", "नई"], ["repaint", "Repaint", "दोबारा पेंट"]),
        "new",
      ),
      count("coats", "Coats", "कोट", 2),
      numField("coverage", "Coverage per litre per coat", "एक लीटर एक कोट में", {
        suffixEn: "sqft",
        suffixHi: "वर्ग फुट",
        helpEn: "Leave blank to use the default for the chosen paint type.",
        helpHi: "खाली छोड़ें तो चुने हुए पेंट का डिफ़ॉल्ट लगेगा।",
      }),
      count("primerCoats", "Primer coats", "प्राइमर कोट", 1),
      toggle("putty", "Wall putty", "वॉल पुट्टी", "yes"),
      rate("paintRate", "Paint rate per litre", "पेंट रेट प्रति लीटर", {
        suffixEn: "₹/L",
        suffixHi: "₹/लीटर",
      }),
    ],
    compute: (v) => {
      const sqft = toSqft(num(v, "area"));
      const cov = num(v, "coverage") || PAINT_COVERAGE[str(v, "ptype")] || 130;
      const litres = cov > 0 ? (sqft * num(v, "coats")) / cov : 0;
      const primerL = cov > 0 ? (sqft * num(v, "primerCoats")) / 100 : 0;
      // Putty: ~1 kg covers 12 sqft over two coats; only on new surfaces by default.
      const puttyKg = flag(v, "putty") ? sqft / 12 : 0;
      return {
        litres,
        buckets20: ceilQty(litres / 20),
        buckets4: ceilQty(litres / 4),
        primerL,
        puttyKg,
        puttyBags: ceilQty(puttyKg / 40),
        labourDays: sqft / 200,
        cost: litres * num(v, "paintRate"),
      };
    },
    outputs: [
      primaryOut("litres", "Paint", "पेंट", { unitEn: "litre", unitHi: "लीटर", precision: 1 }),
      intOut("buckets20", "20 L buckets", "20 लीटर बाल्टी", {
        unitEn: "nos",
        unitHi: "नग",
        group: "main",
      }),
      intOut("buckets4", "4 L buckets", "4 लीटर बाल्टी", { unitEn: "nos", unitHi: "नग" }),
      out("primerL", "Primer", "प्राइमर", { unitEn: "litre", unitHi: "लीटर", precision: 1 }),
      out("puttyKg", "Putty", "पुट्टी", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 1,
        showIf: (_v, o) => (o.puttyKg ?? 0) > 0,
      }),
      intOut("puttyBags", "Putty", "पुट्टी", {
        unitEn: "40 kg bags",
        unitHi: "40 किलो बोरी",
        showIf: (_v, o) => (o.puttyKg ?? 0) > 0,
      }),
      out("labourDays", "Painter days", "पेंटर के दिन", {
        unitEn: "days",
        unitHi: "दिन",
        precision: 1,
        group: "check",
      }),
      moneyOut("cost", "Paint cost", "पेंट का खर्चा"),
    ],
    formula: [
      "litres = area(sqft) × coats ÷ coverage",
      "putty ≈ 1 kg per 12 sqft · primer ≈ 100 sqft/L",
    ],
    notesEn:
      "Coverage varies by brand — check the bucket. Defaults: emulsion 130, exterior 110, enamel 150, distemper 160 sqft/L/coat.",
    notesHi:
      "खपत ब्रांड से बदलती है — बाल्टी पर देखें। डिफ़ॉल्ट: इमल्शन 130, बाहरी 110, एनामेल 150, डिस्टेंपर 160 वर्ग फुट/लीटर/कोट।",
  },
  {
    id: "putty-primer",
    category: "finishes",
    nameEn: "Putty & primer",
    nameHi: "पुट्टी और प्राइमर",
    keywords: ["putty", "पुट्टी", "primer", "प्राइमर", "birla", "jk"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      count("puttyCoats", "Putty coats", "पुट्टी कोट", 2),
      count("primerCoats", "Primer coats", "प्राइमर कोट", 1),
      rate("puttyRate", "Putty rate per kg", "पुट्टी रेट प्रति किलो", {
        suffixEn: "₹/kg",
        suffixHi: "₹/किलो",
      }),
    ],
    compute: (v) => {
      const sqft = toSqft(num(v, "area"));
      // ~1 kg per 12 sqft for two coats → 24 sqft per coat per kg.
      const puttyKg = (sqft * num(v, "puttyCoats")) / 24;
      const primerL = (sqft * num(v, "primerCoats")) / 100;
      return {
        puttyKg,
        puttyBags: ceilQty(puttyKg / 40),
        primerL,
        cost: puttyKg * num(v, "puttyRate"),
      };
    },
    outputs: [
      primaryOut("puttyKg", "Putty", "पुट्टी", { unitEn: "kg", unitHi: "किलो", precision: 1 }),
      intOut("puttyBags", "Putty", "पुट्टी", {
        unitEn: "40 kg bags",
        unitHi: "40 किलो बोरी",
        group: "main",
      }),
      out("primerL", "Primer", "प्राइमर", { unitEn: "litre", unitHi: "लीटर", precision: 1 }),
      moneyOut("cost", "Putty cost", "पुट्टी का खर्चा"),
    ],
    formula: ["putty = area(sqft) × coats ÷ 24", "primer = area(sqft) × coats ÷ 100"],
    notesEn: "Rough or freshly plastered walls drink more putty than these averages.",
    notesHi: "खुरदरी या नई प्लास्टर की दीवार इन औसतों से ज़्यादा पुट्टी खींचती है।",
  },
  {
    id: "false-ceiling",
    category: "finishes",
    nameEn: "False ceiling",
    nameHi: "फॉल्स सीलिंग",
    keywords: ["false ceiling", "pop", "पीओपी", "gypsum", "grid ceiling", "सीलिंग"],
    fields: [
      areaField("area", "Ceiling area", "सीलिंग का क्षेत्रफल"),
      select(
        "ctype",
        "Type",
        "प्रकार",
        opts(
          ["pop", "POP", "पी.ओ.पी."],
          ["gypsum", "Gypsum board", "जिप्सम बोर्ड"],
          ["grid", "Grid / mineral fibre", "ग्रिड / मिनरल फाइबर"],
        ),
        "gypsum",
      ),
      thick("frameSp", "Frame spacing", "फ्रेम की दूरी", { default: 600 }),
      wastage(8),
      rate("rateSqft", "Rate per sqft", "रेट प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
    ],
    compute: (v) => {
      const area = num(v, "area") * (1 + num(v, "wastage") / 100);
      const sqft = toSqft(area);
      const kind = str(v, "ctype");
      // Gypsum board 8×4 ft = 2.97 m²; grid tile 2×2 ft = 0.372 m².
      const sheets = kind === "gypsum" ? ceilQty(area / 2.97) : 0;
      const gridTiles = kind === "grid" ? ceilQty(area / 0.372) : 0;
      const popBags = kind === "pop" ? ceilQty(area / 2.5) : 0;
      const sp = num(v, "frameSp");
      const channelsM = sp > 0 ? area / sp : 0;
      return {
        sheets,
        gridTiles,
        popBags,
        channelsRunFt: channelsM / 0.3048,
        screws: ceilQty(area * 15),
        cost: sqft * num(v, "rateSqft"),
      };
    },
    outputs: [
      primaryOut("channelsRunFt", "Channels / framing", "चैनल / फ्रेम", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 0,
      }),
      intOut("sheets", "Gypsum boards (8×4)", "जिप्सम बोर्ड (8×4)", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.sheets ?? 0) > 0,
      }),
      intOut("gridTiles", "Grid tiles (2×2)", "ग्रिड टाइल (2×2)", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.gridTiles ?? 0) > 0,
      }),
      intOut("popBags", "POP bags", "पी.ओ.पी. बोरी", {
        unitEn: "bags",
        unitHi: "बोरी",
        showIf: (_v, o) => (o.popBags ?? 0) > 0,
      }),
      intOut("screws", "Screws", "स्क्रू", { unitEn: "nos", unitHi: "नग" }),
      moneyOut("cost", "Ceiling cost", "सीलिंग का खर्चा"),
    ],
    formula: [
      "channels = area ÷ frame spacing",
      "gypsum sheets = ⌈area ÷ 2.97 m²⌉",
      "grid tiles = ⌈area ÷ 0.372 m²⌉",
    ],
    notesEn: "Framing length is a flat grid estimate — drops, curves and cove lights add to it.",
    notesHi: "फ्रेम की लंबाई सीधे ग्रिड का अंदाज़ा है — ड्रॉप, गोलाई और कोव लाइट में और लगेगा।",
  },
  {
    id: "waterproofing",
    category: "finishes",
    nameEn: "Waterproofing",
    nameHi: "वॉटरप्रूफिंग",
    keywords: ["waterproofing", "वॉटरप्रूफिंग", "leakage", "seepage", "coba", "membrane", "chemical"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      select(
        "wtype",
        "Type",
        "प्रकार",
        opts(
          ["chemical", "Chemical coating", "केमिकल कोटिंग"],
          ["membrane", "Membrane sheet", "मेम्ब्रेन शीट"],
          ["integral", "Integral (in concrete)", "इंटीग्रल (कंक्रीट में)"],
          ["coba", "Brick-bat coba", "ब्रिक-बैट कोबा"],
        ),
        "chemical",
      ),
      count("coats", "Coats", "कोट", 2),
      numField("coverage", "Coverage per kg per coat", "एक किलो एक कोट में", {
        default: 1,
        suffixEn: "m²",
        suffixHi: "वर्ग मीटर",
      }),
      rate("rateSqft", "Rate per sqft", "रेट प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
    ],
    compute: (v) => {
      const area = num(v, "area");
      const kind = str(v, "wtype");
      const cov = num(v, "coverage") || 1;
      const chemicalKg =
        kind === "chemical" || kind === "integral" ? (area * num(v, "coats")) / cov : 0;
      // Membrane rolls are 1 m × 10 m, laid with a 10% overlap.
      const rolls = kind === "membrane" ? ceilQty((area * 1.1) / 10) : 0;
      const cobaM3 = kind === "coba" ? area * 0.075 : 0;
      return {
        chemicalKg,
        rolls,
        cobaM3,
        cobaBrass: cobaM3 / CONST.BRASS_M3,
        cost: toSqft(area) * num(v, "rateSqft"),
      };
    },
    outputs: [
      primaryOut("chemicalKg", "Chemical", "केमिकल", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 1,
        showIf: (_v, o) => (o.chemicalKg ?? 0) > 0,
      }),
      intOut("rolls", "Membrane rolls (1×10 m)", "मेम्ब्रेन रोल (1×10 मी)", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.rolls ?? 0) > 0,
      }),
      out("cobaM3", "Coba volume", "कोबा घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        showIf: (_v, o) => (o.cobaM3 ?? 0) > 0,
      }),
      moneyOut("cost", "Waterproofing cost", "वॉटरप्रूफिंग का खर्चा"),
    ],
    formula: [
      "chemical = area × coats ÷ coverage",
      "membrane rolls = ⌈area × 1.1 ÷ 10 m²⌉",
      "coba ≈ 75 mm average thickness",
    ],
    notesEn:
      "Coverage is brand-specific and printed on the pack — the default of 1 m²/kg/coat is only a starting point.",
    notesHi: "खपत ब्रांड के हिसाब से पैक पर लिखी होती है — 1 वर्ग मीटर/किलो/कोट सिर्फ़ शुरुआती अंदाज़ा है।",
  },
  {
    id: "marble-granite",
    category: "finishes",
    nameEn: "Marble / granite",
    nameHi: "मार्बल / ग्रेनाइट",
    keywords: ["marble", "मार्बल", "granite", "ग्रेनाइट", "stone", "patthar", "polishing"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      dim("slabL", "Slab length", "स्लैब की लंबाई", { default: 6 }),
      dim("slabW", "Slab width", "स्लैब की चौड़ाई", { default: 2 }),
      thick("thickness", "Thickness", "मोटाई", { default: 18 }),
      wastage(12),
      rate("rateSqft", "Rate per sqft", "रेट प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
      rate("polishRate", "Polishing per sqft", "पॉलिश प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
      }),
    ],
    compute: (v) => {
      const need = num(v, "area") * (1 + num(v, "wastage") / 100);
      const slab = num(v, "slabL") * num(v, "slabW");
      const sqft = toSqft(need);
      return {
        slabs: slab > 0 ? ceilQty(need / slab) : 0,
        sqft,
        weightKg: need * num(v, "thickness") * 2700,
        cost: sqft * num(v, "rateSqft"),
        polishCost: toSqft(num(v, "area")) * num(v, "polishRate"),
      };
    },
    outputs: [
      primaryOut("slabs", "Slabs", "स्लैब", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("sqft", "Stone to buy", "खरीदना है", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "main",
      }),
      out("weightKg", "Weight", "वज़न", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 0,
        group: "check",
      }),
      moneyOut("cost", "Stone cost", "पत्थर का खर्चा"),
      moneyOut("polishCost", "Polishing cost", "पॉलिश का खर्चा"),
    ],
    formula: ["slabs = ⌈area × (1 + wastage) ÷ slab area⌉", "weight = volume × 2700 kg/m³"],
    notesEn:
      "Natural stone wastes more than tile — 12% assumes ordinary cutting, not a patterned layout.",
    notesHi:
      "कुदरती पत्थर टाइल से ज़्यादा बर्बाद होता है — 12% सामान्य कटाई का है, डिज़ाइन वाली बिछाई का नहीं।",
  },
  {
    id: "skirting",
    category: "finishes",
    nameEn: "Skirting",
    nameHi: "स्कर्टिंग",
    keywords: ["skirting", "स्कर्टिंग", "border", "patti"],
    fields: [
      dim("length", "Room length", "कमरे की लंबाई"),
      dim("width", "Room width", "कमरे की चौड़ाई"),
      dim("doorW", "Total door width to deduct", "घटाने के लिए दरवाज़े की कुल चौड़ाई", { default: 3 }),
      dim("height", "Skirting height", "स्कर्टिंग की ऊंचाई", { defaultUnit: "mm", default: 100 }),
      select("tile", "Tile size", "टाइल का साइज़", TILE_SIZES, "600x600"),
      thick("tileL", "Tile length", "टाइल की लंबाई", {
        default: 600,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      thick("tileW", "Tile width", "टाइल की चौड़ाई", {
        default: 600,
        showIf: (v) => str(v, "tile") === "custom",
      }),
      wastage(8),
      rate("rateFt", "Rate per running ft", "रेट प्रति रनिंग फुट", {
        suffixEn: "₹/ft",
        suffixHi: "₹/फुट",
      }),
    ],
    compute: (v) => {
      const run = Math.max(2 * (num(v, "length") + num(v, "width")) - num(v, "doorW"), 0);
      const runFt = run / 0.3048;
      const area = run * num(v, "height") * (1 + num(v, "wastage") / 100);
      const face = tileArea(v);
      // One full tile is cut into strips of the skirting height.
      const stripsPerTile = num(v, "height") > 0 ? floorQty(Math.sqrt(face) / num(v, "height")) : 0;
      const pieces = face > 0 ? ceilQty(area / face) : 0;
      return {
        runFt,
        runM: run,
        areaM2: area,
        pieces,
        stripsPerTile,
        cost: runFt * num(v, "rateFt"),
      };
    },
    outputs: [
      primaryOut("runFt", "Skirting length", "स्कर्टिंग की लंबाई", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 1,
      }),
      out("runM", "Skirting length", "स्कर्टिंग की लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      intOut("pieces", "Full tiles to cut from", "कटाई के लिए पूरी टाइल", {
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("stripsPerTile", "Strips per tile", "एक टाइल से पट्टियाँ", {
        unitEn: "nos",
        unitHi: "नग",
        group: "check",
      }),
      moneyOut("cost", "Skirting cost", "स्कर्टिंग का खर्चा"),
    ],
    formula: [
      "run = 2 × (L + W) − door widths",
      "tiles = ⌈run × height × (1 + wastage) ÷ tile face area⌉",
    ],
    notesEn:
      "Assumes skirting is cut from the same floor tile. Ready-made skirting is sold by running foot — use the run above.",
    notesHi:
      "मान लिया गया है कि स्कर्टिंग उसी फर्श टाइल से कटेगी। बनी-बनाई स्कर्टिंग रनिंग फुट में मिलती है — ऊपर की लंबाई लें।",
  },
];
