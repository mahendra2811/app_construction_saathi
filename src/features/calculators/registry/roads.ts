/**
 * F. ROADS.
 *
 * Road material is ordered by WEIGHT (tonne) and laid by VOLUME, so every layer
 * calculator reports both and carries the layer's own density — GSB, WMM and BC do
 * not weigh the same, and using one density for all of them is how a WMM order
 * arrives 15% short.
 */
import { CONST, ceilQty, toBrass } from "../constants";
import { num, str, type Calculator } from "../types";
import {
  areaField,
  dim,
  intOut,
  moneyOut,
  numField,
  opts,
  out,
  pct,
  primaryOut,
  rate,
  select,
  thick,
  wastage,
} from "./shared";

/** Compacted density in kg/m³ + the usual laid thickness in mm. */
const LAYERS: Record<string, { density: number; thickness: number }> = {
  GSB: { density: 2100, thickness: 200 },
  WMM: { density: 2200, thickness: 150 },
  WBM: { density: 2100, thickness: 100 },
  DBM: { density: 2400, thickness: 75 },
  BC: { density: 2400, thickness: 40 },
  PQC: { density: 2500, thickness: 250 },
};

const LAYER_OPTIONS = opts(
  ["GSB", "GSB — granular sub-base", "GSB — ग्रेन्युलर सब-बेस"],
  ["WMM", "WMM — wet mix macadam", "WMM — वेट मिक्स मैकडम"],
  ["WBM", "WBM — water bound macadam", "WBM — वॉटर बाउंड मैकडम"],
  ["DBM", "DBM — dense bituminous macadam", "DBM — डेंस बिटुमिनस मैकडम"],
  ["BC", "BC — bituminous concrete", "BC — बिटुमिनस कंक्रीट"],
  ["PQC", "PQC — pavement quality concrete", "PQC — पेवमेंट क्वालिटी कंक्रीट"],
);

const TRUCK_TONNE = 20;

export const ROADS: Calculator[] = [
  {
    id: "road-layers",
    category: "roads",
    nameEn: "Road layer quantity",
    nameHi: "सड़क की परत की मात्रा",
    useEn: "Volume, tonnage and trips for one pavement layer.",
    useHi: "एक परत का घनफल, टन और फेरे।",
    keywords: ["road", "सड़क", "gsb", "wmm", "wbm", "dbm", "bc", "pqc", "layer", "pavement"],
    fields: [
      dim("length", "Road length", "सड़क की लंबाई", { defaultUnit: "m", default: 100 }),
      dim("width", "Road width", "सड़क की चौड़ाई", { defaultUnit: "m", default: 7 }),
      select("layer", "Layer", "परत", LAYER_OPTIONS, "WMM"),
      thick("thickness", "Thickness", "मोटाई", { default: 150 }),
      pct("camber", "Camber", "कैम्बर", 2.5),
      wastage(5),
      rate("rateTonne", "Rate per tonne", "रेट प्रति टन", { suffixEn: "₹/tonne", suffixHi: "₹/टन" }),
    ],
    compute: (v) => {
      const layer = LAYERS[str(v, "layer")] ?? LAYERS.WMM!;
      const area = num(v, "length") * num(v, "width");
      // Camber raises the crown, so the mean thickness is a touch more than the edge.
      const mean = num(v, "thickness") + (num(v, "width") * num(v, "camber")) / 100 / 4;
      const m3 = area * mean * (1 + num(v, "wastage") / 100);
      const tonnes = (m3 * layer.density) / 1000;
      return {
        areaM2: area,
        m3,
        brass: toBrass(m3),
        tonnes,
        trips: ceilQty(tonnes / TRUCK_TONNE),
        cost: tonnes * num(v, "rateTonne"),
      };
    },
    outputs: [
      primaryOut("tonnes", "Material", "सामान", { unitEn: "tonne", unitHi: "टन", precision: 1 }),
      out("m3", "Volume", "घनफल", { unitEn: "m³", unitHi: "घन मीटर", precision: 2, group: "main" }),
      out("brass", "Volume", "घनफल", { unitEn: "brass", unitHi: "ब्रास" }),
      out("areaM2", "Road area", "सड़क का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 1,
        group: "check",
      }),
      intOut("trips", "Truck trips (20 t)", "गाड़ी के फेरे (20 टन)", { unitEn: "trips", unitHi: "फेरे" }),
      moneyOut("cost", "Material cost", "सामान का खर्चा"),
    ],
    formula: [
      "mean thickness = thickness + (width × camber%) ÷ 4",
      "volume = length × width × mean thickness × (1 + wastage)",
      "tonnes = volume × layer density (GSB 2100 · WMM 2200 · DBM/BC 2400 · PQC 2500 kg/m³)",
    ],
    notesEn:
      "Densities are compacted values. Quarries quote loose tonnage — confirm which one your rate is against.",
    notesHi: "घनत्व दबे हुए मान हैं। खदान वाले ढीले टन में रेट बताते हैं — रेट किस पर है, पक्का कर लें।",
  },
  {
    id: "bitumen",
    category: "roads",
    nameEn: "Bitumen quantity",
    nameHi: "डामर की मात्रा",
    keywords: ["bitumen", "डामर", "damar", "prime coat", "tack coat", "seal coat", "emulsion"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल", { defaultUnit: "sqm" }),
      select(
        "btype",
        "Coat type",
        "कोट का प्रकार",
        opts(
          ["prime", "Prime coat", "प्राइम कोट"],
          ["tack", "Tack coat", "टैक कोट"],
          ["seal", "Seal coat", "सील कोट"],
        ),
        "prime",
      ),
      numField("rateKgM2", "Rate", "दर", {
        suffixEn: "kg/m²",
        suffixHi: "किग्रा/वर्ग मी",
        helpEn: "Leave blank for the type default",
        helpHi: "खाली छोड़ें तो डिफ़ॉल्ट लगेगा",
      }),
      rate("rateKg", "Bitumen rate per kg", "डामर रेट प्रति किलो", {
        suffixEn: "₹/kg",
        suffixHi: "₹/किलो",
      }),
    ],
    compute: (v) => {
      const def = { prime: 0.9, tack: 0.25, seal: 0.98 }[str(v, "btype")] ?? 0.9;
      const perM2 = num(v, "rateKgM2") || def;
      const kg = num(v, "area") * perM2;
      return { kg, tonnes: kg / 1000, drums: ceilQty(kg / 157), cost: kg * num(v, "rateKg") };
    },
    outputs: [
      primaryOut("kg", "Bitumen", "डामर", { unitEn: "kg", unitHi: "किलो", precision: 0 }),
      out("tonnes", "Bitumen", "डामर", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      intOut("drums", "Drums (157 kg)", "ड्रम (157 किलो)", { unitEn: "nos", unitHi: "नग" }),
      moneyOut("cost", "Bitumen cost", "डामर का खर्चा"),
    ],
    formula: ["kg = area × rate per m² (prime 0.9 · tack 0.25 · seal 0.98)"],
    notesEn:
      "MoRTH ranges: prime 0.6–1.0, tack 0.20–0.30 kg/m². Use the specified figure for the job when you have one.",
    notesHi: "MoRTH सीमा: प्राइम 0.6–1.0, टैक 0.20–0.30 किग्रा/वर्ग मी। काम की तय दर मिले तो वही डालें।",
  },
  {
    id: "paver-blocks",
    category: "roads",
    nameEn: "Paver blocks",
    nameHi: "पेवर ब्लॉक",
    keywords: ["paver", "पेवर", "interlocking", "block", "herringbone", "parking"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      select(
        "block",
        "Block size",
        "ब्लॉक का साइज़",
        opts(
          ["zigzag", "Zigzag 225×112", "ज़िगज़ैग 225×112"],
          ["rect", "Rectangular 200×100", "चौकोर 200×100"],
          ["square", "Square 200×200", "वर्ग 200×200"],
          ["custom", "Custom", "अपना साइज़"],
        ),
        "zigzag",
      ),
      thick("bl", "Block length", "ब्लॉक की लंबाई", {
        default: 225,
        showIf: (v) => str(v, "block") === "custom",
      }),
      thick("bw", "Block width", "ब्लॉक की चौड़ाई", {
        default: 112,
        showIf: (v) => str(v, "block") === "custom",
      }),
      select(
        "pattern",
        "Pattern",
        "पैटर्न",
        opts(
          ["herringbone", "Herringbone", "हेरिंगबोन"],
          ["basketweave", "Basketweave", "बास्केटवीव"],
          ["stretcher", "Stretcher", "स्ट्रेचर"],
        ),
        "herringbone",
      ),
      thick("bedding", "Sand bedding", "रेत का बेड", { default: 40 }),
      rate("blockRate", "Rate per block", "रेट प्रति ब्लॉक"),
    ],
    compute: (v) => {
      const face =
        str(v, "block") === "custom"
          ? num(v, "bl") * num(v, "bw")
          : ({ zigzag: 0.225 * 0.112, rect: 0.2 * 0.1, square: 0.2 * 0.2 }[str(v, "block")] ??
            0.0252);
      // Herringbone needs the most cutting at the edges; stretcher the least.
      const waste = { herringbone: 8, basketweave: 5, stretcher: 4 }[str(v, "pattern")] ?? 8;
      const area = num(v, "area");
      const blocks = face > 0 ? ceilQty((area / face) * (1 + waste / 100)) : 0;
      const sandM3 = area * num(v, "bedding");
      return {
        blocks,
        wastePct: waste,
        sandM3,
        sandBrass: toBrass(sandM3),
        edgeRunFt: (4 * Math.sqrt(area)) / 0.3048,
        cost: blocks * num(v, "blockRate"),
      };
    },
    outputs: [
      primaryOut("blocks", "Paver blocks", "पेवर ब्लॉक", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("sandM3", "Sand bedding", "रेत का बेड", { unitEn: "m³", unitHi: "घन मीटर", precision: 2 }),
      out("sandBrass", "Sand bedding", "रेत का बेड", { unitEn: "brass", unitHi: "ब्रास" }),
      out("edgeRunFt", "Edge restraint", "किनारे की पट्टी", {
        unitEn: "running ft",
        unitHi: "रनिंग फुट",
        precision: 0,
      }),
      out("wastePct", "Wastage applied", "लगाई गई बर्बादी", {
        unitEn: "%",
        unitHi: "%",
        precision: 0,
        group: "check",
      }),
      moneyOut("cost", "Block cost", "ब्लॉक का खर्चा"),
    ],
    formula: [
      "blocks = ⌈area ÷ block face × (1 + pattern wastage)⌉",
      "herringbone 8% · basketweave 5% · stretcher 4%",
    ],
    notesEn:
      "Edge restraint assumes a square area — measure the real perimeter for an L-shaped or curved job.",
    notesHi: "किनारे की पट्टी वर्गाकार क्षेत्र मानकर है — L आकार या गोलाई वाले काम में असली परिधि नापें।",
  },
  {
    id: "road-area",
    category: "roads",
    nameEn: "Road area & embankment",
    nameHi: "सड़क क्षेत्रफल और तटबंध",
    keywords: ["road area", "embankment", "तटबंध", "shoulder", "formation", "side slope"],
    fields: [
      dim("length", "Road length", "सड़क की लंबाई", { defaultUnit: "m", default: 1000 }),
      dim("carriageway", "Carriageway width", "कैरिजवे की चौड़ाई", { defaultUnit: "m", default: 7 }),
      dim("shoulder", "Shoulder width (each side)", "शोल्डर की चौड़ाई (हर तरफ़)", {
        defaultUnit: "m",
        default: 1.5,
      }),
      dim("height", "Embankment height", "तटबंध की ऊंचाई", { defaultUnit: "m", default: 1 }),
      numField("slope", "Side slope (1 : n)", "साइड ढलान (1 : n)", { default: 2 }),
    ],
    compute: (v) => {
      const L = num(v, "length");
      const top = num(v, "carriageway") + 2 * num(v, "shoulder");
      const h = num(v, "height");
      const n = num(v, "slope");
      // Trapezoid: A = (top + n·h) · h; the bottom widens by n·h on each side.
      const csArea = (top + n * h) * h;
      const vol = csArea * L;
      return {
        csArea,
        embankmentM3: vol,
        carriagewayM2: num(v, "carriageway") * L,
        totalAreaM2: top * L,
        bottomWidth: top + 2 * n * h,
        trips: ceilQty((vol * 1.25) / (CONST.CFT_M3 * 600)),
      };
    },
    outputs: [
      primaryOut("embankmentM3", "Embankment volume", "तटबंध का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 1,
      }),
      out("totalAreaM2", "Formation area", "फॉर्मेशन क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 1,
        group: "main",
      }),
      out("carriagewayM2", "Carriageway area", "कैरिजवे क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 1,
      }),
      out("csArea", "Cross-section area", "क्रॉस-सेक्शन क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "check",
      }),
      out("bottomWidth", "Bottom width", "नीचे की चौड़ाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "check",
      }),
      intOut("trips", "Trips (10-wheeler, bulked)", "फेरे (10-चक्का, फूली मिट्टी)", {
        unitEn: "trips",
        unitHi: "फेरे",
      }),
    ],
    formula: [
      "cross-section = (top width + n × h) × h",
      "volume = cross-section × length",
      "bottom width = top + 2 × n × h",
    ],
    notesEn:
      "A 1:2 side slope is the usual figure for ordinary soil embankments. Trips assume 25% bulking and a 600 cft tipper.",
    notesHi: "सामान्य मिट्टी के तटबंध में 1:2 ढलान आम है। फेरे 25% फूलाव और 600 घन फुट टिप्पर मानकर हैं।",
  },
];
