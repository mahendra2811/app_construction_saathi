/**
 * C. MASONRY & PLASTER.
 *
 * The one subtlety worth stating: a brick has TWO volumes. The NOMINAL one
 * (with its 10 mm mortar joint) is what divides the wall to give a brick count;
 * the ACTUAL one is what the bricks physically displace, and the difference is
 * the mortar. Using one volume for both is the classic way to under-order sand.
 */
import { CONST, ceilQty, mixMaterials, mortarOf, toSqft } from "../constants";
import { flag, num, str, type Calculator, type Values } from "../types";
import {
  areaField,
  count,
  dim,
  intOut,
  moneyOut,
  mortarField,
  mortarOutputs,
  opts,
  out,
  primaryOut,
  rate,
  select,
  thick,
  toggle,
  volField,
  wastage,
} from "./shared";

/** Wet mortar volume → cement bags + sand, at the chosen ratio. */
function mortarFrom(wetM3: number, v: Values) {
  const r = mortarOf(str(v, "ratio"));
  const dry = wetM3 * CONST.DRY_WET_MORTAR;
  const m = mixMaterials(dry, r.c, r.s, 0);
  return {
    mortarWetM3: wetM3,
    mortarDryM3: dry,
    cementBags: m.cementBags,
    sandM3: m.sandM3,
    sandCft: m.sandCft,
    sandBrass: m.sandBrass,
  };
}

const WALL_THICKNESS = opts(
  ["0.115", '4½" / 115 mm', '4½" / 115 मिमी'],
  ["0.23", '9" / 230 mm', '9" / 230 मिमी'],
  ["0.345", '13½" / 345 mm', '13½" / 345 मिमी'],
);

const BRICK_SIZES = opts(
  ["std", "Standard 190×90×90", "स्टैंडर्ड 190×90×90"],
  ["mod", "Modular 200×100×100", "मॉड्यूलर 200×100×100"],
  ["custom", "Custom", "अपना साइज़"],
);

const MORTAR_NOTE_EN = "Mortar dry factor 1.33 applied. Cement bags are rounded up.";
const MORTAR_NOTE_HI = "मसाले का सूखा फैक्टर 1.33 लगाया गया है। सीमेंट की बोरी ऊपर की ओर पूर्णांक की गई है।";

export const MASONRY: Calculator[] = [
  {
    id: "brickwork",
    category: "masonry",
    nameEn: "Brick work",
    nameHi: "ईंट की चिनाई",
    useEn: "Bricks, cement and sand for a wall.",
    useHi: "दीवार के लिए ईंट, सीमेंट और रेत।",
    keywords: ["brick", "ईंट", "eent", "chinai", "चिनाई", "wall", "masonry"],
    fields: [
      dim("length", "Wall length", "दीवार की लंबाई"),
      dim("height", "Wall height", "दीवार की ऊंचाई"),
      select("thickness", "Wall thickness", "दीवार की मोटाई", WALL_THICKNESS, "0.23"),
      select("brick", "Brick size", "ईंट का साइज़", BRICK_SIZES, "std"),
      thick("bl", "Brick length", "ईंट की लंबाई", {
        default: 190,
        showIf: (v) => str(v, "brick") === "custom",
      }),
      thick("bw", "Brick width", "ईंट की चौड़ाई", {
        default: 90,
        showIf: (v) => str(v, "brick") === "custom",
      }),
      thick("bh", "Brick height", "ईंट की ऊंचाई", {
        default: 90,
        showIf: (v) => str(v, "brick") === "custom",
      }),
      thick("joint", "Mortar joint", "मसाले का जोड़", { default: 10 }),
      mortarField("1:6"),
      areaField("openings", "Openings to deduct", "घटाने के लिए दरवाज़े/खिड़की", { default: 0 }),
      wastage(5),
      rate("brickRate", "Rate per 1000 bricks", "रेट प्रति 1000 ईंट", {
        suffixEn: "₹/1000",
        suffixHi: "₹/1000",
      }),
    ],
    compute: (v) => {
      const kind = str(v, "brick");
      const actual =
        kind === "custom"
          ? { l: num(v, "bl"), w: num(v, "bw"), h: num(v, "bh") }
          : kind === "mod"
            ? { l: 0.19, w: 0.09, h: 0.09 }
            : CONST.BRICK_STD;
      const j = num(v, "joint");
      const actualVol = actual.l * actual.w * actual.h;
      const nominalVol = (actual.l + j) * (actual.w + j) * (actual.h + j);
      const wallVol = Math.max(
        num(v, "length") * num(v, "height") * Number(str(v, "thickness")) -
          num(v, "openings") * Number(str(v, "thickness")),
        0,
      );
      const exact = nominalVol > 0 ? wallVol / nominalVol : 0;
      const bricks = ceilQty(exact * (1 + num(v, "wastage") / 100));
      const mortarWet = Math.max(wallVol - exact * actualVol, 0);
      return {
        wallVolM3: wallVol,
        bricks,
        ...mortarFrom(mortarWet, v),
        brickCost: (bricks / 1000) * num(v, "brickRate"),
      };
    },
    outputs: [
      primaryOut("bricks", "Bricks", "ईंट", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("wallVolM3", "Wall volume", "दीवार का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "main",
      }),
      ...mortarOutputs(),
      out("mortarWetM3", "Mortar volume", "मसाले का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
      moneyOut("brickCost", "Brick cost", "ईंट का खर्चा"),
    ],
    formula: [
      "wall volume = L × H × T − openings × T",
      "bricks = volume ÷ (nominal brick volume) × (1 + wastage)",
      "mortar (wet) = wall volume − bricks × actual brick volume",
      "mortar (dry) = wet × 1.33, split by the cement:sand ratio",
    ],
    notesEn: `Nominal brick volume includes the mortar joint; actual does not. ${MORTAR_NOTE_EN}`,
    notesHi: `नॉमिनल साइज़ में मसाले का जोड़ शामिल है, असली साइज़ में नहीं। ${MORTAR_NOTE_HI}`,
  },
  {
    id: "blockwork",
    category: "masonry",
    nameEn: "AAC / concrete block work",
    nameHi: "AAC / ब्लॉक की चिनाई",
    keywords: ["aac", "block", "ब्लॉक", "siporex", "adhesive"],
    fields: [
      areaField("area", "Wall area", "दीवार का क्षेत्रफल"),
      select(
        "block",
        "Block size",
        "ब्लॉक का साइज़",
        opts(
          ["600x200x100", "600×200×100", "600×200×100"],
          ["600x200x150", "600×200×150", "600×200×150"],
          ["600x200x200", "600×200×200", "600×200×200"],
          ["600x200x230", "600×200×230", "600×200×230"],
        ),
        "600x200x200",
      ),
      select(
        "bond",
        "Jointing",
        "जोड़ का तरीका",
        opts(
          ["adhesive", "Block adhesive", "ब्लॉक एडहेसिव"],
          ["mortar", "Cement mortar", "सीमेंट मसाला"],
        ),
        "adhesive",
      ),
      mortarField("1:6"),
      areaField("openings", "Openings to deduct", "घटाने के लिए दरवाज़े/खिड़की", { default: 0 }),
      wastage(5),
      rate("blockRate", "Rate per block", "रेट प्रति ब्लॉक", { suffixEn: "₹", suffixHi: "₹" }),
    ],
    compute: (v) => {
      const [bl, bh, bt] = str(v, "block")
        .split("x")
        .map((x) => Number(x) / 1000);
      const faceArea = (bl ?? 0.6) * (bh ?? 0.2);
      const net = Math.max(num(v, "area") - num(v, "openings"), 0);
      const exact = faceArea > 0 ? net / faceArea : 0;
      const blocks = ceilQty(exact * (1 + num(v, "wastage") / 100));
      const wallVol = net * (bt ?? 0.2);
      const adhesive = str(v, "bond") === "adhesive";
      // Thin-bed adhesive: ~4 kg/m² of wall; a 40 kg bag covers ~10 m².
      const adhesiveBags = adhesive ? ceilQty((net * 4) / 40) : 0;
      // Mortar bed of ~10 mm over the bedding face.
      const mortarWet = adhesive ? 0 : net * 0.01;
      return {
        blocks,
        wallVolM3: wallVol,
        adhesiveBags,
        ...mortarFrom(mortarWet, v),
        blockCost: blocks * num(v, "blockRate"),
      };
    },
    outputs: [
      primaryOut("blocks", "Blocks", "ब्लॉक", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      intOut("adhesiveBags", "Adhesive", "एडहेसिव", {
        unitEn: "40 kg bags",
        unitHi: "40 किलो बोरी",
        showIf: (_v, o) => (o.adhesiveBags ?? 0) > 0,
      }),
      ...mortarOutputs().map((o) => ({ ...o, showIf: (v: Values) => str(v, "bond") === "mortar" })),
      out("wallVolM3", "Wall volume", "दीवार का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
      moneyOut("blockCost", "Block cost", "ब्लॉक का खर्चा"),
    ],
    formula: [
      "blocks = (area − openings) ÷ block face area × (1 + wastage)",
      "adhesive ≈ 4 kg per m² of wall",
    ],
    notesEn: "Adhesive coverage varies by brand — 4 kg/m² is a thin-bed average. Check the bag.",
    notesHi: "एडहेसिव की खपत ब्रांड से बदलती है — 4 किग्रा/वर्ग मीटर औसत है। बोरी पर देख लें।",
  },
  {
    id: "plaster",
    category: "masonry",
    nameEn: "Plaster",
    nameHi: "प्लास्टर",
    useEn: "Cement and sand for plastering a wall or ceiling.",
    useHi: "दीवार या छत के प्लास्टर के लिए सीमेंट और रेत।",
    keywords: ["plaster", "प्लास्टर", "palaster", "rendering", "putai"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      select(
        "ptype",
        "Plaster type",
        "प्लास्टर का प्रकार",
        opts(
          ["12", "Internal — 12 mm", "अंदर — 12 मिमी"],
          ["15", "External — 15 mm", "बाहर — 15 मिमी"],
          ["6", "Ceiling — 6 mm", "छत — 6 मिमी"],
          ["custom", "Custom", "अपनी मोटाई"],
        ),
        "12",
      ),
      thick("custom", "Thickness", "मोटाई", {
        default: 12,
        showIf: (v) => str(v, "ptype") === "custom",
      }),
      mortarField("1:6"),
      toggle("bothSides", "Both sides", "दोनों तरफ़", "no"),
      wastage(10),
    ],
    compute: (v) => {
      const t = str(v, "ptype") === "custom" ? num(v, "custom") : Number(str(v, "ptype")) / 1000;
      const area = num(v, "area") * (flag(v, "bothSides") ? 2 : 1);
      const wet = area * t * (1 + num(v, "wastage") / 100);
      return { plasterAreaM2: area, plasterAreaSqft: toSqft(area), ...mortarFrom(wet, v) };
    },
    outputs: [
      primaryOut("cementBags", "Cement", "सीमेंट", {
        format: "integer",
        precision: 0,
        unitEn: "bags",
        unitHi: "बोरी",
      }),
      out("sandM3", "Sand", "रेत", { unitEn: "m³", unitHi: "घन मीटर", group: "main" }),
      out("sandCft", "Sand", "रेत", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
      out("sandBrass", "Sand", "रेत", { unitEn: "brass", unitHi: "ब्रास" }),
      out("plasterAreaSqft", "Area plastered", "प्लास्टर का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "check",
      }),
      out("mortarWetM3", "Mortar volume", "मसाले का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
    ],
    formula: [
      "wet = area × thickness × (1 + wastage)",
      "dry = wet × 1.33",
      "split by the cement:sand ratio",
    ],
    notesEn: MORTAR_NOTE_EN,
    notesHi: MORTAR_NOTE_HI,
  },
  {
    id: "mortar",
    category: "masonry",
    nameEn: "Mortar quantity",
    nameHi: "मसाले की मात्रा",
    useEn: "Cement and sand for a known volume of mortar.",
    useHi: "तय घनफल के मसाले के लिए सीमेंट और रेत।",
    keywords: ["mortar", "masala", "मसाला", "cement sand", "ratio"],
    fields: [volField("volume", "Mortar volume (wet)", "मसाले का घनफल (गीला)"), mortarField("1:6")],
    compute: (v) => mortarFrom(num(v, "volume"), v),
    outputs: [
      primaryOut("cementBags", "Cement", "सीमेंट", {
        format: "integer",
        precision: 0,
        unitEn: "bags",
        unitHi: "बोरी",
      }),
      out("sandM3", "Sand", "रेत", { unitEn: "m³", unitHi: "घन मीटर", group: "main" }),
      out("sandCft", "Sand", "रेत", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
      out("sandBrass", "Sand", "रेत", { unitEn: "brass", unitHi: "ब्रास" }),
      out("mortarDryM3", "Dry volume", "सूखा घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 3,
        group: "check",
      }),
    ],
    formula: ["dry = wet × 1.33", "cement = dry × c/(c+s) ; sand = dry × s/(c+s)"],
    notesEn: MORTAR_NOTE_EN,
    notesHi: MORTAR_NOTE_HI,
  },
  {
    id: "pointing",
    category: "masonry",
    nameEn: "Pointing",
    nameHi: "पॉइंटिंग",
    keywords: ["pointing", "flush", "ruled", "weathered", "joint filling"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      select(
        "ptype",
        "Pointing type",
        "पॉइंटिंग का प्रकार",
        opts(
          ["flush", "Flush", "फ्लश"],
          ["ruled", "Ruled", "रूल्ड"],
          ["weathered", "Weathered", "वेदर्ड"],
        ),
        "flush",
      ),
      mortarField("1:4"),
      wastage(10),
    ],
    compute: (v) => {
      // Effective mortar depth by type (m of mortar per m² of face).
      const depth = { flush: 0.006, ruled: 0.008, weathered: 0.01 }[str(v, "ptype")] ?? 0.006;
      const wet = num(v, "area") * depth * (1 + num(v, "wastage") / 100);
      return mortarFrom(wet, v);
    },
    outputs: [
      primaryOut("cementBags", "Cement", "सीमेंट", {
        format: "integer",
        precision: 0,
        unitEn: "bags",
        unitHi: "बोरी",
      }),
      out("sandM3", "Sand", "रेत", { unitEn: "m³", unitHi: "घन मीटर", group: "main" }),
      out("sandCft", "Sand", "रेत", { unitEn: "cft", unitHi: "घन फुट", precision: 1 }),
    ],
    formula: ["mortar = area × effective depth (flush 6 mm · ruled 8 mm · weathered 10 mm) × 1.33"],
    notesEn:
      "Depths are typical site figures, not a code value — pointing consumption varies with joint width.",
    notesHi: "ये गहराई साइट के आम आँकड़े हैं, कोड का मान नहीं — जोड़ की चौड़ाई से खपत बदलती है।",
  },
  {
    id: "wall-area",
    category: "masonry",
    nameEn: "Wall / room area",
    nameHi: "दीवार / कमरे का क्षेत्रफल",
    useEn:
      "Net wall area after deducting doors and windows — the input every finish calculator wants.",
    useHi: "दरवाज़े-खिड़की घटाकर दीवार का साफ़ क्षेत्रफल — हर फिनिशिंग कैलकुलेटर की ज़रूरत।",
    keywords: ["area", "क्षेत्रफल", "room", "kamra", "wall area", "deduction"],
    fields: [
      dim("length", "Room length", "कमरे की लंबाई"),
      dim("width", "Room width", "कमरे की चौड़ाई"),
      dim("height", "Room height", "कमरे की ऊंचाई", { default: 10 }),
      count("doors", "Number of doors", "दरवाज़ों की संख्या", 1),
      dim("doorW", "Door width", "दरवाज़े की चौड़ाई", { default: 3 }),
      dim("doorH", "Door height", "दरवाज़े की ऊंचाई", { default: 7 }),
      count("windows", "Number of windows", "खिड़कियों की संख्या", 1),
      dim("winW", "Window width", "खिड़की की चौड़ाई", { default: 4 }),
      dim("winH", "Window height", "खिड़की की ऊंचाई", { default: 4 }),
    ],
    compute: (v) => {
      const perimeter = 2 * (num(v, "length") + num(v, "width"));
      const gross = perimeter * num(v, "height");
      const deduct =
        num(v, "doors") * num(v, "doorW") * num(v, "doorH") +
        num(v, "windows") * num(v, "winW") * num(v, "winH");
      const net = Math.max(gross - deduct, 0);
      const floor = num(v, "length") * num(v, "width");
      return {
        netM2: net,
        netSqft: toSqft(net),
        grossM2: gross,
        grossSqft: toSqft(gross),
        deductM2: deduct,
        floorM2: floor,
        floorSqft: toSqft(floor),
        perimeterM: perimeter,
      };
    },
    outputs: [
      primaryOut("netSqft", "Net wall area", "साफ़ दीवार क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
      }),
      out("netM2", "Net wall area", "साफ़ दीवार क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        group: "main",
      }),
      out("grossSqft", "Gross wall area", "कुल दीवार क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
        group: "check",
      }),
      out("deductM2", "Deductions", "घटाया गया", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        group: "check",
      }),
      out("floorSqft", "Floor / ceiling area", "फर्श / छत क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 1,
      }),
      out("perimeterM", "Perimeter", "परिधि", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "check",
      }),
    ],
    formula: ["gross = 2 × (L + W) × H", "net = gross − doors − windows", "floor = L × W"],
    notesEn: "Ceiling area equals floor area; the perimeter is what the skirting calculator wants.",
    notesHi: "छत का क्षेत्रफल फर्श जितना ही है; परिधि स्कर्टिंग कैलकुलेटर में काम आती है।",
  },
];
