/**
 * E. EARTHWORK.
 *
 * The thing site people get wrong here is BULKING: soil expands 20–30% the moment
 * it is dug, so the volume that leaves the site in trucks is not the volume of the
 * hole. Every calculator in this file reports both, and the trips are always counted
 * off the BULKED figure — that is the number the tractor driver is paid against.
 */
import { CONST, MATERIAL_OPTIONS, ceilQty, densityOf, toBrass, toCft } from "../constants";
import { num, rows, str, type Calculator, type CalcSettings } from "../types";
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
  volField,
} from "./shared";

/** Vehicle capacities in cft — the two big ones are user-configurable (§ Settings). */
function vehicleCft(kind: string, s: CalcSettings, custom: number): number {
  switch (kind) {
    case "trolley":
      return s.trolleyCft;
    case "tipper_6":
      return s.tipper6Cft;
    case "tipper_10":
      return s.tipper10Cft;
    default:
      return custom;
  }
}

const VEHICLES = opts(
  ["trolley", "Tractor trolley", "ट्रैक्टर ट्रॉली"],
  ["tipper_6", "6-wheeler tipper", "6-चक्का टिप्पर"],
  ["tipper_10", "10-wheeler tipper", "10-चक्का टिप्पर"],
  ["custom", "Custom capacity", "अपनी क्षमता"],
);

export const EARTHWORK: Calculator[] = [
  {
    id: "excavation",
    category: "earthwork",
    nameEn: "Excavation",
    nameHi: "खुदाई",
    useEn: "Volume dug, volume that leaves the site, and what it costs.",
    useHi: "कितना खोदा, कितना बाहर जाएगा, और खर्चा कितना।",
    keywords: ["excavation", "khudai", "खुदाई", "digging", "pit", "trench", "jcb", "neev"],
    fields: [
      select(
        "shape",
        "Shape",
        "आकार",
        opts(
          ["pit", "Rectangular pit", "चौकोर गड्ढा"],
          ["trench", "Trench", "नाली/ट्रेंच"],
          ["sloped", "Sloped sides", "ढलान वाली"],
        ),
        "pit",
      ),
      dim("length", "Length", "लंबाई"),
      dim("width", "Width (top)", "चौड़ाई (ऊपर)"),
      dim("bottomW", "Width (bottom)", "चौड़ाई (नीचे)", {
        showIf: (v) => str(v, "shape") === "sloped",
      }),
      dim("depth", "Depth", "गहराई"),
      count("nos", "Number", "संख्या", 1),
      numField("bulking", "Bulking factor", "फूलने का फैक्टर", {
        default: 1.25,
        helpEn: "1.25 = soil expands 25% when dug",
        helpHi: "1.25 = खुदाई पर मिट्टी 25% फूलती है",
      }),
      select("vehicle", "Vehicle", "गाड़ी", VEHICLES, "trolley"),
      numField("customCft", "Capacity", "क्षमता", {
        default: 100,
        suffixEn: "cft",
        suffixHi: "घन फुट",
        showIf: (v) => str(v, "vehicle") === "custom",
      }),
      rate("rateM3", "Rate per m³", "रेट प्रति घन मीटर", { suffixEn: "₹/m³", suffixHi: "₹/घन मीटर" }),
      numField("outputPerDay", "Output per labourer per day", "एक मज़दूर एक दिन में", {
        default: 3,
        suffixEn: "m³",
        suffixHi: "घन मीटर",
      }),
    ],
    compute: (v, s) => {
      const topW = num(v, "width");
      const w = str(v, "shape") === "sloped" ? (topW + num(v, "bottomW")) / 2 : topW;
      const m3 = num(v, "length") * w * num(v, "depth") * num(v, "nos");
      const bulked = m3 * (num(v, "bulking") || 1);
      const cap = vehicleCft(str(v, "vehicle"), s, num(v, "customCft")) * CONST.CFT_M3;
      const perDay = num(v, "outputPerDay");
      return {
        m3,
        cft: toCft(m3),
        brass: toBrass(m3),
        bulkedM3: bulked,
        trips: cap > 0 ? ceilQty(bulked / cap) : 0,
        labourDays: perDay > 0 ? m3 / perDay : 0,
        cost: m3 * num(v, "rateM3"),
      };
    },
    outputs: [
      primaryOut("m3", "Excavation volume", "खुदाई का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("cft", "Excavation volume", "खुदाई का घनफल", {
        unitEn: "cft",
        unitHi: "घन फुट",
        precision: 1,
        group: "main",
      }),
      out("brass", "Excavation volume", "खुदाई का घनफल", {
        unitEn: "brass",
        unitHi: "ब्रास",
        group: "main",
      }),
      out("bulkedM3", "Loose / bulked volume", "फूला हुआ घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      intOut("trips", "Truck trips", "गाड़ी के फेरे", { unitEn: "trips", unitHi: "फेरे" }),
      out("labourDays", "Labour days", "मज़दूरी के दिन", {
        unitEn: "days",
        unitHi: "दिन",
        precision: 1,
        group: "check",
      }),
      moneyOut("cost", "Excavation cost", "खुदाई का खर्चा"),
    ],
    formula: [
      "volume = L × W × D × N   (sloped: W = average of top and bottom)",
      "bulked = volume × bulking factor",
      "trips = ⌈bulked ÷ vehicle capacity⌉",
    ],
    notesEn:
      "Bulked volume is what LEAVES the site — soil expands 20–30% when dug, so trips are counted off it, not off the hole.",
    notesHi:
      "फूला हुआ घनफल ही साइट से बाहर जाता है — खुदाई पर मिट्टी 20–30% फूलती है, इसलिए फेरे उसी पर गिने जाते हैं।",
  },
  {
    id: "backfilling",
    category: "earthwork",
    nameEn: "Backfilling",
    nameHi: "भराई",
    useEn: "How much soil goes back, and how much is left over.",
    useHi: "कितनी मिट्टी वापस भरेगी और कितनी बचेगी।",
    keywords: ["backfill", "bharai", "भराई", "filling", "surplus soil"],
    fields: [
      volField("excavated", "Excavated volume", "खुदाई का घनफल"),
      volField("structure", "Structure volume", "ढांचे का घनफल"),
      numField("compaction", "Compaction factor", "दबाव फैक्टर", { default: 1.1 }),
      select("vehicle", "Vehicle", "गाड़ी", VEHICLES, "trolley"),
      numField("customCft", "Capacity", "क्षमता", {
        default: 100,
        suffixEn: "cft",
        suffixHi: "घन फुट",
        showIf: (v) => str(v, "vehicle") === "custom",
      }),
    ],
    compute: (v, s) => {
      const need = Math.max(num(v, "excavated") - num(v, "structure"), 0);
      const loose = need * (num(v, "compaction") || 1);
      // Balance is judged against the LOOSE soil the fill consumes, not the finished
      // volume: compaction means a 70 m³ fill eats 77 m³ of what came out of the hole,
      // and that difference is exactly what decides whether trucks come or go.
      const surplus = num(v, "excavated") - loose;
      const cap = vehicleCft(str(v, "vehicle"), s, num(v, "customCft")) * CONST.CFT_M3;
      return {
        backfillM3: need,
        looseM3: loose,
        surplusM3: Math.max(surplus, 0),
        deficitM3: Math.max(-surplus, 0),
        trips: cap > 0 ? ceilQty(Math.abs(surplus) / cap) : 0,
      };
    },
    outputs: [
      primaryOut("backfillM3", "Backfill needed", "भराई चाहिए", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("looseM3", "Loose soil to bring", "ढीली मिट्टी लानी है", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("surplusM3", "Surplus soil", "बची हुई मिट्टी", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        showIf: (_v, o) => (o.surplusM3 ?? 0) > 0,
      }),
      out("deficitM3", "Shortfall", "कम पड़ रही मिट्टी", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        showIf: (_v, o) => (o.deficitM3 ?? 0) > 0,
      }),
      intOut("trips", "Trips to move it", "ढुलाई के फेरे", { unitEn: "trips", unitHi: "फेरे" }),
    ],
    formula: [
      "backfill = excavated − structure",
      "loose soil needed = backfill × compaction factor",
    ],
    notesEn:
      "Compacted backfill needs MORE loose soil than its finished volume — that is what the compaction factor is for.",
    notesHi: "दबाई हुई भराई के लिए तैयार घनफल से ज़्यादा ढीली मिट्टी चाहिए — दबाव फैक्टर इसीलिए है।",
  },
  {
    id: "cut-fill",
    category: "earthwork",
    nameEn: "Cut & fill",
    nameHi: "कटाई और भराई",
    useEn: "Level a plot: how much comes off the high side and goes onto the low side.",
    useHi: "प्लॉट को समतल करना: ऊँचे हिस्से से कितना कटेगा और नीचे कितना भरेगा।",
    keywords: ["cut fill", "levelling", "समतल", "plot level", "grading"],
    fields: [
      {
        key: "points",
        labelEn: "Points",
        labelHi: "बिंदु",
        type: "rows",
        columns: [
          { key: "name", labelEn: "Point", labelHi: "बिंदु", type: "text", default: "", wide: true },
          {
            key: "area",
            labelEn: "Area (m²)",
            labelHi: "क्षेत्रफल (वर्ग मी)",
            type: "number",
            default: 0,
          },
          {
            key: "existing",
            labelEn: "Existing (m)",
            labelHi: "मौजूदा लेवल (मी)",
            type: "number",
            default: 0,
          },
          {
            key: "required",
            labelEn: "Required (m)",
            labelHi: "ज़रूरी लेवल (मी)",
            type: "number",
            default: 0,
          },
        ],
      },
      numField("bulking", "Bulking factor", "फूलने का फैक्टर", { default: 1.25 }),
    ],
    compute: (v) => {
      let cut = 0;
      let fill = 0;
      for (const r of rows(v, "points")) {
        const area = Number(r.area) || 0;
        const diff = (Number(r.existing) || 0) - (Number(r.required) || 0);
        if (diff > 0) cut += area * diff;
        else fill += area * -diff;
      }
      const net = cut - fill;
      return {
        cutM3: cut,
        fillM3: fill,
        netM3: Math.abs(net),
        exportM3: net > 0 ? net * (num(v, "bulking") || 1) : 0,
        importM3: net < 0 ? -net : 0,
      };
    },
    outputs: [
      primaryOut("netM3", "Net imbalance", "कुल असंतुलन", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("cutM3", "Cut volume", "कटाई का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("fillM3", "Fill volume", "भराई का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("exportM3", "Soil to remove (bulked)", "बाहर भेजनी है (फूली हुई)", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        showIf: (_v, o) => (o.exportM3 ?? 0) > 0,
      }),
      out("importM3", "Soil to bring in", "बाहर से लानी है", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        showIf: (_v, o) => (o.importM3 ?? 0) > 0,
      }),
    ],
    formula: [
      "per point: difference = existing − required",
      "cut = Σ area × positive difference · fill = Σ area × negative difference",
    ],
    notesEn:
      "Each row is one grid square with its own area — the sum of the areas should equal the plot area. Levels are in metres.",
    notesHi: "हर पंक्ति एक ग्रिड खाना है — सब क्षेत्रफल जोड़कर प्लॉट का क्षेत्रफल आना चाहिए। लेवल मीटर में हैं।",
  },
  {
    id: "soil-compaction",
    category: "earthwork",
    nameEn: "Compaction / murram layers",
    nameHi: "दबाई / मुरम की परतें",
    keywords: ["compaction", "murram", "मुरम", "layers", "roller", "filling"],
    fields: [
      areaField("area", "Area", "क्षेत्रफल"),
      dim("layer", "Layer thickness", "एक परत की मोटाई", { defaultUnit: "mm", default: 200 }),
      count("layers", "Number of layers", "परतों की संख्या", 3),
      numField("compaction", "Compaction factor", "दबाव फैक्टर", { default: 1.25 }),
      select("material", "Material", "सामान", MATERIAL_OPTIONS, "red_mud"),
      select("vehicle", "Vehicle", "गाड़ी", VEHICLES, "trolley"),
      numField("customCft", "Capacity", "क्षमता", {
        default: 100,
        suffixEn: "cft",
        suffixHi: "घन फुट",
        showIf: (v) => str(v, "vehicle") === "custom",
      }),
      rate("rateM3", "Rate per m³", "रेट प्रति घन मीटर", { suffixEn: "₹/m³", suffixHi: "₹/घन मीटर" }),
    ],
    compute: (v, s) => {
      const compacted = num(v, "area") * num(v, "layer") * num(v, "layers");
      const loose = compacted * (num(v, "compaction") || 1);
      const cap = vehicleCft(str(v, "vehicle"), s, num(v, "customCft")) * CONST.CFT_M3;
      return {
        compactedM3: compacted,
        looseM3: loose,
        looseBrass: toBrass(loose),
        tonnes: (loose * densityOf(str(v, "material"))) / 1000,
        trips: cap > 0 ? ceilQty(loose / cap) : 0,
        cost: loose * num(v, "rateM3"),
      };
    },
    outputs: [
      primaryOut("looseM3", "Loose material needed", "ढीला सामान चाहिए", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("compactedM3", "Compacted volume", "दबा हुआ घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("looseBrass", "Loose material", "ढीला सामान", { unitEn: "brass", unitHi: "ब्रास" }),
      out("tonnes", "Weight", "वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 1,
        group: "check",
      }),
      intOut("trips", "Trips", "फेरे", { unitEn: "trips", unitHi: "फेरे" }),
      moneyOut("cost", "Material cost", "सामान का खर्चा"),
    ],
    formula: [
      "compacted = area × layer thickness × layers",
      "loose = compacted × compaction factor",
    ],
    notesEn:
      "Order the LOOSE figure — that is what arrives on the truck. The compacted figure is what stays after rolling.",
    notesHi: "ऑर्डर ढीले वाले आँकड़े पर दें — गाड़ी में वही आता है। दबा हुआ आँकड़ा रोलर के बाद बचता है।",
  },
  {
    id: "truck-trips",
    category: "earthwork",
    nameEn: "Truck / trolley trips",
    nameHi: "गाड़ी के फेरे",
    useEn: "How many trips to move a volume of material, and what they cost.",
    useHi: "कितना सामान ढोने में कितने फेरे लगेंगे और खर्चा कितना।",
    keywords: ["trips", "फेरे", "trolley", "ट्रॉली", "tipper", "dumper", "transport", "bhada"],
    fields: [
      volField("volume", "Total volume", "कुल घनफल", { defaultUnit: "brass" }),
      select("vehicle", "Vehicle type", "गाड़ी का प्रकार", VEHICLES, "trolley"),
      numField("customCft", "Capacity", "क्षमता", {
        default: 100,
        suffixEn: "cft",
        suffixHi: "घन फुट",
        showIf: (v) => str(v, "vehicle") === "custom",
      }),
      select("material", "Material", "सामान", MATERIAL_OPTIONS, "sand_dry"),
      numField("ratedTonne", "Vehicle rated load", "गाड़ी की भार क्षमता", {
        default: 0,
        suffixEn: "tonne",
        suffixHi: "टन",
      }),
      rate("ratePerTrip", "Rate per trip", "रेट प्रति फेरा"),
    ],
    compute: (v, s) => {
      const vol = num(v, "volume");
      const capM3 = vehicleCft(str(v, "vehicle"), s, num(v, "customCft")) * CONST.CFT_M3;
      const trips = capM3 > 0 ? ceilQty(vol / capM3) : 0;
      const lastLoad = capM3 > 0 ? vol - (trips - 1) * capM3 : 0;
      const loadTonne = (capM3 * densityOf(str(v, "material"))) / 1000;
      const rated = num(v, "ratedTonne");
      return {
        trips,
        lastLoadCft: toCft(Math.max(lastLoad, 0)),
        loadTonne,
        overloaded: rated > 0 && loadTonne > rated ? 1 : 0,
        cost: trips * num(v, "ratePerTrip"),
      };
    },
    outputs: [
      primaryOut("trips", "Trips needed", "ज़रूरी फेरे", {
        format: "integer",
        precision: 0,
        unitEn: "trips",
        unitHi: "फेरे",
      }),
      out("lastLoadCft", "Last trip part load", "आख़िरी फेरे का अधूरा भार", {
        unitEn: "cft",
        unitHi: "घन फुट",
        precision: 1,
        group: "check",
      }),
      out("loadTonne", "Weight per full trip", "एक भरे फेरे का वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 2,
        group: "check",
      }),
      intOut("overloaded", "Overloaded by weight (1 = yes)", "वज़न से ओवरलोड (1 = हाँ)", {
        group: "check",
        showIf: (_v, o) => (o.overloaded ?? 0) > 0,
      }),
      moneyOut("cost", "Transport cost", "ढुलाई का खर्चा"),
    ],
    formula: [
      "trips = ⌈volume ÷ vehicle capacity⌉",
      "weight per trip = capacity × material density",
    ],
    notesEn:
      "Sand at 1600 kg/m³ overloads a truck by WEIGHT long before it fills by volume — enter the rated load to be warned.",
    notesHi:
      "1600 किग्रा/घन मीटर वाली रेत गाड़ी को घनफल भरने से बहुत पहले वज़न से ओवरलोड कर देती है — भार क्षमता भरें तो चेतावनी मिलेगी।",
    warn: (v) =>
      num(v, "ratedTonne") > 0
        ? null
        : {
            en: "Enter the vehicle rated load to get an overload check.",
            hi: "ओवरलोड जाँच के लिए गाड़ी की भार क्षमता भरें।",
          },
  },
];
