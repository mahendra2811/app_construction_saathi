import { ceilQty, floorQty } from "../constants";
/**
 * B. STEEL & REINFORCEMENT.
 *
 * `steel-weight` is the single most-used calculator on any Indian site, and every
 * other calculator here ends by calling the same `barWeight` — d²/162 — so a slab's
 * steel and a loose bundle of bars can never be weighed by two different rules.
 *
 * ⚠️ Bar diameter is a SELECT, so its value arrives as a string. `dia()` parses it.
 */
import { num, str, type Calculator, type Values } from "../types";
import {
  count,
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
} from "./shared";

const BAR_DIAS = [6, 8, 10, 12, 16, 20, 25, 32, 40];
const diaOptions = BAR_DIAS.map((d) => ({
  value: String(d),
  labelEn: `${d} mm`,
  labelHi: `${d} मिमी`,
}));

/** The site formula: kg = d² ÷ 162.28 × length(m). Equivalent to π/4·d²·7850. */
export function barWeight(diaMm: number, lengthM: number, nos = 1): number {
  return ((diaMm * diaMm) / 162.28) * lengthM * nos;
}

const dia = (v: Values, key = "dia") => Number(str(v, key)) || 0;

const diaField = (key: string, en: string, hi: string, def = "12") =>
  select(key, en, hi, diaOptions, def);

const steelCostOutputs = [moneyOut("cost", "Steel cost", "सरिया का खर्चा")];

const BAR_LEN_NOTE_EN =
  "Steel is sold in 12 m lengths; the bar count assumes you can cut from full lengths without joining.";
const BAR_LEN_NOTE_HI =
  "सरिया 12 मीटर की लंबाई में मिलता है; गिनती मानकर चलती है कि पूरी लंबाई से कटाई होगी।";

export const STEEL: Calculator[] = [
  {
    id: "steel-weight",
    category: "steel",
    nameEn: "Steel bar weight",
    nameHi: "सरिया का वज़न",
    useEn: "Weight of a bundle of bars of one diameter.",
    useHi: "एक साइज़ के सरिये के बंडल का वज़न।",
    keywords: [
      "sariya",
      "सरिया",
      "tmt",
      "rod",
      "bar",
      "reinforcement",
      "weight",
      "d2/162",
      "loha",
      "लोहा",
    ],
    fields: [
      diaField("dia", "Bar diameter", "सरिया का साइज़"),
      dim("length", "Length per bar", "एक सरिये की लंबाई", { defaultUnit: "m", default: 12 }),
      count("nos", "Number of bars", "सरियों की संख्या", 1),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const kg = barWeight(dia(v), num(v, "length"), num(v, "nos"));
      const totalLength = num(v, "length") * num(v, "nos");
      return {
        kg,
        tonne: kg / 1000,
        quintal: kg / 100,
        totalLength,
        bars12m: ceilQty(totalLength / 12),
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Weight", "वज़न", { unitEn: "kg", unitHi: "किलो" }),
      out("tonne", "Weight", "वज़न", { unitEn: "tonne", unitHi: "टन", precision: 3, group: "main" }),
      out("quintal", "Weight", "वज़न", { unitEn: "quintal", unitHi: "क्विंटल", group: "main" }),
      out("totalLength", "Total length", "कुल लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 1,
        group: "check",
      }),
      intOut("bars12m", "Standard 12 m lengths", "12 मीटर के सरिये", {
        unitEn: "nos",
        unitHi: "नग",
        group: "check",
      }),
      ...steelCostOutputs,
    ],
    formula: ["kg = (d² ÷ 162.28) × length in metres × number of bars"],
    notesEn: `d²/162 formula, steel density 7850 kg/m³. ${BAR_LEN_NOTE_EN}`,
    notesHi: `d²/162 सूत्र, सरिये का घनत्व 7850 किग्रा/घन मीटर। ${BAR_LEN_NOTE_HI}`,
  },
  {
    id: "steel-slab",
    category: "steel",
    nameEn: "Slab reinforcement",
    nameHi: "स्लैब की सरिया",
    useEn: "Main + distribution bars for a slab, with binding wire.",
    useHi: "स्लैब की मेन और डिस्ट्रीब्यूशन सरिया, बाँधने का तार सहित।",
    keywords: ["slab steel", "jaali", "जाली", "mesh", "chhat sariya"],
    fields: [
      dim("length", "Slab length", "स्लैब लंबाई"),
      dim("width", "Slab width", "स्लैब चौड़ाई"),
      diaField("mainDia", "Main bar dia", "मेन सरिया साइज़", "12"),
      thick("mainSp", "Main bar spacing", "मेन सरिया दूरी", { default: 150 }),
      diaField("distDia", "Distribution bar dia", "डिस्ट्रीब्यूशन साइज़", "8"),
      thick("distSp", "Distribution spacing", "डिस्ट्रीब्यूशन दूरी", { default: 200 }),
      thick("cover", "Cover", "कवर", { default: 25 }),
      select("layers", "Layers", "परतें", opts(["1", "Single", "एक"], ["2", "Double", "दो"]), "1"),
      pct("lap", "Lap allowance", "लैप छूट", 3),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const L = num(v, "length");
      const W = num(v, "width");
      const cover = num(v, "cover");
      const layers = Number(str(v, "layers")) || 1;
      const lap = 1 + num(v, "lap") / 100;
      const mainSp = num(v, "mainSp");
      const distSp = num(v, "distSp");
      // Main bars run along L and are counted across W (and vice versa).
      const mainNos = mainSp > 0 ? ceilQty((W - 2 * cover) / mainSp) + 1 : 0;
      const distNos = distSp > 0 ? ceilQty((L - 2 * cover) / distSp) + 1 : 0;
      const mainLen = Math.max(L - 2 * cover, 0) * mainNos * layers * lap;
      const distLen = Math.max(W - 2 * cover, 0) * distNos * layers * lap;
      const mainKg = barWeight(dia(v, "mainDia"), mainLen);
      const distKg = barWeight(dia(v, "distDia"), distLen);
      const kg = mainKg + distKg;
      return {
        mainNos: mainNos * layers,
        mainLen,
        mainKg,
        distNos: distNos * layers,
        distLen,
        distKg,
        kg,
        tonne: kg / 1000,
        wireKg: (kg / 1000) * 9,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Total steel", "कुल सरिया", { unitEn: "kg", unitHi: "किलो" }),
      out("tonne", "Total steel", "कुल सरिया", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      intOut("mainNos", "Main bars", "मेन सरिया", { unitEn: "nos", unitHi: "नग" }),
      out("mainLen", "Main bar length", "मेन सरिया लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 1,
      }),
      out("mainKg", "Main bar weight", "मेन सरिया वज़न", { unitEn: "kg", unitHi: "किलो" }),
      intOut("distNos", "Distribution bars", "डिस्ट्रीब्यूशन सरिया", { unitEn: "nos", unitHi: "नग" }),
      out("distLen", "Distribution length", "डिस्ट्रीब्यूशन लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 1,
      }),
      out("distKg", "Distribution weight", "डिस्ट्रीब्यूशन वज़न", { unitEn: "kg", unitHi: "किलो" }),
      out("wireKg", "Binding wire", "बाँधने का तार", { unitEn: "kg", unitHi: "किलो", precision: 1 }),
      ...steelCostOutputs,
    ],
    formula: [
      "n_main = ⌈(W − 2×cover) ÷ spacing⌉ + 1",
      "cutting length ≈ span − 2×cover",
      "weight = (d² ÷ 162.28) × total length",
      "binding wire ≈ 9 kg per tonne of steel",
    ],
    notesEn:
      "Lap allowance is applied as a flat % on length; bends and hooks are NOT added — use the BBS calculator for exact cutting lengths.",
    notesHi:
      "लैप छूट लंबाई पर सीधे % में लगाई गई है; मोड़ और हुक नहीं जोड़े — सटीक कटाई लंबाई के लिए BBS कैलकुलेटर देखें।",
  },
  {
    id: "steel-column",
    category: "steel",
    nameEn: "Column reinforcement",
    nameHi: "कॉलम की सरिया",
    keywords: ["column steel", "stirrup", "रिंग", "ring", "pillar sariya"],
    fields: [
      dim("height", "Column height", "कॉलम ऊंचाई"),
      diaField("mainDia", "Main bar dia", "मेन सरिया साइज़", "16"),
      count("mainNos", "Number of main bars", "मेन सरिया की संख्या", 4),
      diaField("stDia", "Stirrup dia", "रिंग साइज़", "8"),
      thick("stSp", "Stirrup spacing", "रिंग की दूरी", { default: 150 }),
      dim("cl", "Column length", "कॉलम लंबाई", { defaultUnit: "in", default: 9 }),
      dim("cw", "Column width", "कॉलम चौड़ाई", { defaultUnit: "in", default: 9 }),
      thick("cover", "Cover", "कवर", { default: 40 }),
      count("nos", "Number of columns", "कॉलम की संख्या", 1),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const cols = num(v, "nos");
      const h = num(v, "height");
      const cover = num(v, "cover");
      const mainKg = barWeight(dia(v, "mainDia"), h, num(v, "mainNos") * cols);
      const sp = num(v, "stSp");
      const stNos = sp > 0 ? (floorQty(h / sp) + 1) * cols : 0;
      // One stirrup = the perimeter inside the cover + two 135° hooks of 9d each.
      const d = dia(v, "stDia") / 1000;
      const perimeter =
        2 * (Math.max(num(v, "cl") - 2 * cover, 0) + Math.max(num(v, "cw") - 2 * cover, 0));
      const stLen = perimeter + 2 * 9 * d;
      const stKg = barWeight(dia(v, "stDia"), stLen * stNos);
      const kg = mainKg + stKg;
      return {
        mainKg,
        stNos,
        stLen,
        stKg,
        kg,
        tonne: kg / 1000,
        wireKg: (kg / 1000) * 9,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Total steel", "कुल सरिया", { unitEn: "kg", unitHi: "किलो" }),
      out("mainKg", "Main bars", "मेन सरिया", { unitEn: "kg", unitHi: "किलो" }),
      intOut("stNos", "Stirrups", "रिंग", { unitEn: "nos", unitHi: "नग" }),
      out("stLen", "Cutting length per stirrup", "एक रिंग की कटाई लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 3,
      }),
      out("stKg", "Stirrup weight", "रिंग का वज़न", { unitEn: "kg", unitHi: "किलो" }),
      out("tonne", "Total steel", "कुल सरिया", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      out("wireKg", "Binding wire", "बाँधने का तार", { unitEn: "kg", unitHi: "किलो", precision: 1 }),
      ...steelCostOutputs,
    ],
    formula: [
      "stirrups = ⌊height ÷ spacing⌋ + 1",
      "stirrup length = 2×(L−2c) + 2×(W−2c) + 2×9d hooks",
      "weight = (d² ÷ 162.28) × total length",
    ],
    notesEn:
      "Main bars are taken as the full column height with no lap or crank — add lap length separately for multi-storey columns.",
    notesHi:
      "मेन सरिया पूरी कॉलम ऊंचाई मानी गई है, लैप या क्रैंक नहीं जोड़ा — कई मंज़िल के कॉलम में लैप अलग से जोड़ें।",
  },
  {
    id: "steel-beam",
    category: "steel",
    nameEn: "Beam reinforcement",
    nameHi: "बीम की सरिया",
    keywords: ["beam steel", "top bar", "bottom bar", "stirrup"],
    fields: [
      dim("span", "Span", "लंबाई"),
      diaField("topDia", "Top bar dia", "ऊपर की सरिया साइज़", "12"),
      count("topNos", "Top bars", "ऊपर की सरिया", 2),
      diaField("botDia", "Bottom bar dia", "नीचे की सरिया साइज़", "16"),
      count("botNos", "Bottom bars", "नीचे की सरिया", 3),
      diaField("stDia", "Stirrup dia", "रिंग साइज़", "8"),
      thick("stSp", "Stirrup spacing", "रिंग की दूरी", { default: 150 }),
      dim("bw", "Beam width", "बीम चौड़ाई", { defaultUnit: "in", default: 9 }),
      dim("bd", "Beam depth", "बीम गहराई", { defaultUnit: "in", default: 12 }),
      thick("cover", "Cover", "कवर", { default: 25 }),
      count("nos", "Number of beams", "बीम की संख्या", 1),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const beams = num(v, "nos");
      const span = num(v, "span");
      const cover = num(v, "cover");
      const topKg = barWeight(dia(v, "topDia"), span, num(v, "topNos") * beams);
      const botKg = barWeight(dia(v, "botDia"), span, num(v, "botNos") * beams);
      const sp = num(v, "stSp");
      const stNos = sp > 0 ? (floorQty(span / sp) + 1) * beams : 0;
      const d = dia(v, "stDia") / 1000;
      const stLen =
        2 * (Math.max(num(v, "bw") - 2 * cover, 0) + Math.max(num(v, "bd") - 2 * cover, 0)) +
        2 * 9 * d;
      const stKg = barWeight(dia(v, "stDia"), stLen * stNos);
      const kg = topKg + botKg + stKg;
      return {
        topKg,
        botKg,
        stNos,
        stKg,
        kg,
        tonne: kg / 1000,
        wireKg: (kg / 1000) * 9,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Total steel", "कुल सरिया", { unitEn: "kg", unitHi: "किलो" }),
      out("topKg", "Top bars", "ऊपर की सरिया", { unitEn: "kg", unitHi: "किलो" }),
      out("botKg", "Bottom bars", "नीचे की सरिया", { unitEn: "kg", unitHi: "किलो" }),
      intOut("stNos", "Stirrups", "रिंग", { unitEn: "nos", unitHi: "नग" }),
      out("stKg", "Stirrup weight", "रिंग का वज़न", { unitEn: "kg", unitHi: "किलो" }),
      out("tonne", "Total steel", "कुल सरिया", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      out("wireKg", "Binding wire", "बाँधने का तार", { unitEn: "kg", unitHi: "किलो", precision: 1 }),
      ...steelCostOutputs,
    ],
    formula: ["bar weight = (d² ÷ 162.28) × span × count", "stirrups = ⌊span ÷ spacing⌋ + 1"],
    notesEn:
      "Straight bars only — bent-up bars, extra top steel over supports and development length are not included.",
    notesHi:
      "सिर्फ़ सीधी सरिया — मुड़ी हुई सरिया, सपोर्ट के ऊपर की एक्स्ट्रा सरिया और डेवलपमेंट लंबाई शामिल नहीं है।",
  },
  {
    id: "steel-footing",
    category: "steel",
    nameEn: "Footing reinforcement",
    nameHi: "फुटिंग की सरिया",
    keywords: ["footing steel", "neev sariya", "mesh both ways"],
    fields: [
      dim("fl", "Footing length", "फुटिंग लंबाई"),
      dim("fw", "Footing width", "फुटिंग चौड़ाई"),
      diaField("diaL", "Bar dia (along length)", "सरिया साइज़ (लंबाई में)", "12"),
      thick("spL", "Spacing (along length)", "दूरी (लंबाई में)", { default: 150 }),
      diaField("diaW", "Bar dia (along width)", "सरिया साइज़ (चौड़ाई में)", "12"),
      thick("spW", "Spacing (along width)", "दूरी (चौड़ाई में)", { default: 150 }),
      thick("cover", "Cover", "कवर", { default: 50 }),
      count("nos", "Number of footings", "फुटिंग की संख्या", 1),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const f = num(v, "nos");
      const cover = num(v, "cover");
      const L = Math.max(num(v, "fl") - 2 * cover, 0);
      const W = Math.max(num(v, "fw") - 2 * cover, 0);
      const nL = num(v, "spL") > 0 ? ceilQty(W / num(v, "spL")) + 1 : 0;
      const nW = num(v, "spW") > 0 ? ceilQty(L / num(v, "spW")) + 1 : 0;
      const kgL = barWeight(dia(v, "diaL"), L * nL * f);
      const kgW = barWeight(dia(v, "diaW"), W * nW * f);
      const kg = kgL + kgW;
      return {
        barsL: nL * f,
        barsW: nW * f,
        kgL,
        kgW,
        kg,
        tonne: kg / 1000,
        wireKg: (kg / 1000) * 9,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("kg", "Total steel", "कुल सरिया", { unitEn: "kg", unitHi: "किलो" }),
      intOut("barsL", "Bars along length", "लंबाई में सरिया", { unitEn: "nos", unitHi: "नग" }),
      intOut("barsW", "Bars along width", "चौड़ाई में सरिया", { unitEn: "nos", unitHi: "नग" }),
      out("kgL", "Weight (length way)", "वज़न (लंबाई में)", { unitEn: "kg", unitHi: "किलो" }),
      out("kgW", "Weight (width way)", "वज़न (चौड़ाई में)", { unitEn: "kg", unitHi: "किलो" }),
      out("tonne", "Total steel", "कुल सरिया", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 3,
        group: "main",
      }),
      out("wireKg", "Binding wire", "बाँधने का तार", { unitEn: "kg", unitHi: "किलो", precision: 1 }),
      ...steelCostOutputs,
    ],
    formula: ["bars = ⌈(clear dimension) ÷ spacing⌉ + 1", "weight = (d² ÷ 162.28) × total length"],
    notesEn:
      "End hooks are not added — add 2 × 9d per bar if your bar bending schedule calls for them.",
    notesHi: "सिरे के हुक नहीं जोड़े — BBS में ज़रूरत हो तो हर सरिये पर 2 × 9d जोड़ लें।",
  },
  {
    id: "bbs-cutting-length",
    category: "steel",
    nameEn: "Bar bending schedule (cutting length)",
    nameHi: "सरिया कटाई लंबाई (BBS)",
    useEn: "Exact cutting length for one bar, with bend deductions and hooks.",
    useHi: "एक सरिये की सटीक कटाई लंबाई — मोड़ की छूट और हुक सहित।",
    keywords: ["bbs", "cutting length", "bend", "hook", "कटाई", "मोड़"],
    fields: [
      diaField("dia", "Bar diameter", "सरिया साइज़", "12"),
      dim("span", "Clear span", "साफ़ लंबाई"),
      thick("cover", "Cover (each end)", "कवर (हर सिरे पर)", { default: 25 }),
      select(
        "bend",
        "Bend type",
        "मोड़ का प्रकार",
        opts(["45", "45°", "45°"], ["90", "90°", "90°"], ["135", "135°", "135°"]),
        "90",
      ),
      count("bends", "Number of bends", "मोड़ों की संख्या", 2),
      count("hooks", "Number of hooks (9d)", "हुक (9d)", 0),
      count("nos", "Number of bars", "सरियों की संख्या", 1),
      rate("rateKg", "Rate per kg", "रेट प्रति किलो", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const d = dia(v) / 1000;
      const deductPerBend = { "45": 1, "90": 2, "135": 3 }[str(v, "bend")] ?? 2;
      const clear = Math.max(num(v, "span") - 2 * num(v, "cover"), 0);
      const cutting = Math.max(
        clear + num(v, "hooks") * 9 * d - num(v, "bends") * deductPerBend * d,
        0,
      );
      const total = cutting * num(v, "nos");
      const kg = barWeight(dia(v), total);
      return {
        cutting,
        total,
        kg,
        deduction: num(v, "bends") * deductPerBend * d,
        cost: kg * num(v, "rateKg"),
      };
    },
    outputs: [
      primaryOut("cutting", "Cutting length per bar", "एक सरिये की कटाई लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 3,
      }),
      out("total", "Total length", "कुल लंबाई", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 2,
        group: "main",
      }),
      out("kg", "Weight", "वज़न", { unitEn: "kg", unitHi: "किलो" }),
      out("deduction", "Total bend deduction", "कुल मोड़ की छूट", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 3,
        group: "check",
      }),
      ...steelCostOutputs,
    ],
    formula: [
      "cutting = clear span + hooks(9d each) − bends × deduction",
      "deduction per bend: 45° = 1d · 90° = 2d · 135° = 3d",
    ],
    notesEn: "Bend deductions per IS 2502.",
    notesHi: "मोड़ की छूट IS 2502 के अनुसार।",
  },
  {
    id: "lap-development-length",
    category: "steel",
    nameEn: "Lap & development length",
    nameHi: "लैप और डेवलपमेंट लंबाई",
    useEn: "How far a bar must run into the concrete, and how much two bars must overlap.",
    useHi: "सरिया कंक्रीट में कितनी दूर जाए, और दो सरिये कितना ओवरलैप हों।",
    keywords: ["lap", "लैप", "development length", "ld", "anchorage", "overlap", "jodna"],
    fields: [
      diaField("dia", "Bar diameter", "सरिया साइज़", "12"),
      select(
        "grade",
        "Concrete grade",
        "कंक्रीट ग्रेड",
        opts(
          ["M15", "M15", "M15"],
          ["M20", "M20", "M20"],
          ["M25", "M25", "M25"],
          ["M30", "M30", "M30"],
          ["M35", "M35", "M35"],
        ),
        "M20",
      ),
      select(
        "steelGrade",
        "Steel grade",
        "सरिया ग्रेड",
        opts(["415", "Fe415", "Fe415"], ["500", "Fe500", "Fe500"], ["550", "Fe550", "Fe550"]),
        "500",
      ),
      select(
        "condition",
        "Condition",
        "स्थिति",
        opts(
          ["tension", "Tension", "तनाव (tension)"],
          ["compression", "Compression", "दबाव (compression)"],
        ),
        "tension",
      ),
    ],
    compute: (v) => {
      const d = dia(v);
      const fy = Number(str(v, "steelGrade")) || 500;
      // τbd for plain bars (IS 456 Table); deformed bars get the 1.6 factor.
      const tbd = { M15: 1.0, M20: 1.2, M25: 1.4, M30: 1.5, M35: 1.7 }[str(v, "grade")] ?? 1.2;
      const bond = tbd * 1.6 * (str(v, "condition") === "compression" ? 1.25 : 1);
      const ldMm = (d * 0.87 * fy) / (4 * bond);
      const inD = d === 0 ? 0 : ldMm / d;
      const lapMin = str(v, "condition") === "compression" ? 24 * d : 30 * d;
      return {
        ldMm,
        ldInD: inD,
        lapMm: Math.max(ldMm, lapMin),
        lapInD: d === 0 ? 0 : Math.max(ldMm, lapMin) / d,
        anchorageMm: ldMm,
      };
    },
    outputs: [
      primaryOut("ldMm", "Development length", "डेवलपमेंट लंबाई", {
        unitEn: "mm",
        unitHi: "मिमी",
        precision: 0,
      }),
      out("ldInD", "Development length", "डेवलपमेंट लंबाई", {
        unitEn: "× dia",
        unitHi: "× साइज़",
        precision: 1,
        group: "main",
      }),
      out("lapMm", "Lap length", "लैप लंबाई", { unitEn: "mm", unitHi: "मिमी", precision: 0 }),
      out("lapInD", "Lap length", "लैप लंबाई", { unitEn: "× dia", unitHi: "× साइज़", precision: 1 }),
      out("anchorageMm", "Anchorage length", "एंकरेज लंबाई", {
        unitEn: "mm",
        unitHi: "मिमी",
        precision: 0,
        group: "check",
      }),
    ],
    formula: [
      "Ld = (φ × 0.87 fy) ÷ (4 τbd)",
      "deformed bars: τbd × 1.6 · compression: τbd × 1.25 more",
      "lap = greater of Ld and 30φ (tension) / 24φ (compression)",
    ],
    notesEn:
      "IS 456 Cl. 26.2.1, deformed bars. Always check the structural drawing — it overrides this.",
    notesHi: "IS 456 खंड 26.2.1, डिफ़ॉर्म्ड बार। ड्रॉइंग हमेशा ऊपर रहेगी — पहले वही देखें।",
  },
  {
    id: "binding-wire",
    category: "steel",
    nameEn: "Binding wire",
    nameHi: "बाँधने का तार",
    keywords: ["binding wire", "tar", "तार", "annealed"],
    fields: [
      wtFieldSteel(),
      numField("perTonne", "Wire per tonne of steel", "तार प्रति टन सरिया", {
        default: 9,
        suffixEn: "kg",
        suffixHi: "किलो",
      }),
      rate("rateKg", "Wire rate", "तार का रेट", { suffixEn: "₹/kg", suffixHi: "₹/किलो" }),
    ],
    compute: (v) => {
      const wireKg = (num(v, "steelKg") / 1000) * num(v, "perTonne");
      return { wireKg, cost: wireKg * num(v, "rateKg") };
    },
    outputs: [
      primaryOut("wireKg", "Binding wire", "बाँधने का तार", {
        unitEn: "kg",
        unitHi: "किलो",
        precision: 1,
      }),
      moneyOut("cost", "Wire cost", "तार का खर्चा"),
    ],
    formula: ["wire = (steel tonne) × 9 kg"],
    notesEn: "8–12 kg per tonne is the usual range; 9 is the default here and is editable above.",
    notesHi: "आमतौर पर 8–12 किलो प्रति टन लगता है; यहाँ 9 डिफ़ॉल्ट है और ऊपर बदला जा सकता है।",
  },
  {
    id: "steel-cost",
    category: "steel",
    nameEn: "Steel rate & cost",
    nameHi: "सरिया रेट और खर्चा",
    keywords: ["steel cost", "gst", "transport", "sariya rate"],
    fields: [
      wtFieldSteel(),
      select(
        "basis",
        "Rate basis",
        "रेट किस पर",
        opts(["kg", "Per kg", "प्रति किलो"], ["tonne", "Per tonne", "प्रति टन"]),
        "kg",
      ),
      rate("rateValue", "Rate", "रेट"),
      pct("gst", "GST", "जीएसटी", 18),
      rate("transport", "Transport", "भाड़ा"),
    ],
    compute: (v) => {
      const kg = num(v, "steelKg");
      const perKg = str(v, "basis") === "tonne" ? num(v, "rateValue") / 1000 : num(v, "rateValue");
      const base = kg * perKg + num(v, "transport");
      const gst = (base * num(v, "gst")) / 100;
      const total = base + gst;
      return { base, gst, total, effectiveKg: kg === 0 ? 0 : total / kg };
    },
    outputs: [
      primaryOut("total", "Total", "कुल", { format: "currency", precision: 0 }),
      out("base", "Base amount", "मूल राशि", { format: "currency", precision: 0, group: "cost" }),
      out("gst", "GST", "जीएसटी", { format: "currency", precision: 0, group: "cost" }),
      out("effectiveKg", "Effective rate per kg", "असली रेट प्रति किलो", {
        format: "currency",
        precision: 2,
        group: "check",
      }),
    ],
    formula: ["base = weight × rate + transport", "total = base + GST"],
    notesEn: "Transport is added BEFORE GST — change it if your supplier bills freight separately.",
    notesHi: "भाड़ा GST से पहले जोड़ा गया है — अगर सप्लायर अलग से बिल करता है तो बदल लें।",
  },
];

/** The "how much steel" input three of these share. */
function wtFieldSteel() {
  return {
    key: "steelKg",
    labelEn: "Steel weight",
    labelHi: "सरिया का वज़न",
    type: "number" as const,
    unit: "weight" as const,
    defaultUnit: "kg",
    min: 0,
  };
}
