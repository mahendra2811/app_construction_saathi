/**
 * M. MEP & SPECIALITY — services and the odd jobs that do not fit a trade.
 *
 * These are sizing ESTIMATES, not designs. Where a real design is legally or
 * structurally required (electrical load, dams, trusses), the note says so on the
 * screen rather than leaving the number to be mistaken for an authority.
 */
import { CONST, ceilQty, toBrass } from "../constants";
import { flag, num, rowSum, rows, str, type Calculator } from "../types";
import {
  days,
  areaField,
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
  toggle,
  volField,
} from "./shared";

export const MEP: Calculator[] = [
  {
    id: "ac-capacity",
    category: "mep",
    nameEn: "AC tonnage",
    nameHi: "ए.सी. का टन",
    useEn: "What size air conditioner a room needs.",
    useHi: "कमरे में कितने टन का ए.सी. लगेगा।",
    keywords: ["ac", "ए.सी.", "tonnage", "ton", "cooling", "btu", "air conditioner"],
    fields: [
      dim("length", "Room length", "कमरे की लंबाई"),
      dim("width", "Room width", "कमरे की चौड़ाई"),
      dim("height", "Room height", "कमरे की ऊंचाई", { default: 10 }),
      count("people", "Occupants", "लोग", 2),
      count("windows", "Windows", "खिड़कियाँ", 1),
      toggle("topFloor", "Top floor", "सबसे ऊपर की मंज़िल", "no"),
      select(
        "sun",
        "Sun exposure",
        "धूप",
        opts(["low", "Low", "कम"], ["medium", "Medium", "मध्यम"], ["high", "High", "तेज़"]),
        "medium",
      ),
    ],
    compute: (v) => {
      const sqft = (num(v, "length") * num(v, "width")) / CONST.SQFT_M2;
      const ft = num(v, "height") / 0.3048;
      // Rule of thumb: volume ÷ 1000 tons, plus occupant, window and heat-gain loads.
      let tons = (sqft * ft) / 1000;
      tons += num(v, "people") * 0.05;
      tons += num(v, "windows") * 0.05;
      if (flag(v, "topFloor")) tons *= 1.15;
      tons *= { low: 0.95, medium: 1, high: 1.1 }[str(v, "sun")] ?? 1;
      const sizes = [0.8, 1, 1.5, 2, 2.5, 3];
      const suggested = sizes.find((s) => s >= tons) ?? ceilQty(tons * 2) / 2;
      return { tons, btu: tons * 12000, suggested, sqft };
    },
    outputs: [
      primaryOut("suggested", "Suggested capacity", "सुझाई क्षमता", {
        unitEn: "ton",
        unitHi: "टन",
        precision: 1,
      }),
      out("tons", "Calculated load", "निकला हुआ भार", {
        unitEn: "ton",
        unitHi: "टन",
        precision: 2,
        group: "main",
      }),
      out("btu", "Cooling load", "कूलिंग भार", { unitEn: "BTU/hr", unitHi: "BTU/घंटा", precision: 0 }),
      out("sqft", "Room area", "कमरे का क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 0,
        group: "check",
      }),
    ],
    formula: [
      "tons ≈ (sqft × height in ft) ÷ 1000 + 0.05 per occupant + 0.05 per window",
      "top floor ×1.15 · heavy sun ×1.1",
    ],
    notesEn:
      "A rule-of-thumb sizing. A glass façade, a west wall or a kitchen next door pushes this up — a proper heat-load survey is the real answer for anything large.",
    notesHi:
      "यह मोटा अंदाज़ा है। काँच की दीवार, पश्चिम की दीवार या साथ में रसोई हो तो बढ़ जाएगा — बड़े काम के लिए हीट-लोड सर्वे ही सही है।",
  },
  {
    id: "solar-electric",
    category: "mep",
    nameEn: "Solar panel sizing",
    nameHi: "सोलर पैनल का नाप",
    keywords: ["solar", "सोलर", "panel", "kw", "on grid", "off grid", "battery", "bijli"],
    fields: [
      numField("units", "Monthly units", "महीने की यूनिट", {
        default: 300,
        suffixEn: "kWh",
        suffixHi: "kWh",
      }),
      numField("sunHours", "Sun hours per day", "रोज़ के धूप घंटे", {
        default: 5,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      numField("panelW", "Panel wattage", "एक पैनल की क्षमता", {
        default: 540,
        suffixEn: "W",
        suffixHi: "वाट",
      }),
      select(
        "stype",
        "System type",
        "सिस्टम का प्रकार",
        opts(
          ["ongrid", "On-grid", "ऑन-ग्रिड"],
          ["offgrid", "Off-grid", "ऑफ-ग्रिड"],
          ["hybrid", "Hybrid", "हाइब्रिड"],
        ),
        "ongrid",
      ),
      days("backup", "Battery backup days", "बैटरी बैकअप के दिन", 1, {
        showIf: (v) => str(v, "stype") !== "ongrid",
      }),
      rate("costPerKw", "Cost per kW", "प्रति kW कीमत", { default: 55000 }),
      rate("unitRate", "Electricity rate per unit", "बिजली का रेट प्रति यूनिट", { default: 8 }),
    ],
    compute: (v) => {
      const daily = num(v, "units") / 30;
      const sun = num(v, "sunHours") || 5;
      // 0.8 derating for dust, heat, wiring and inverter losses.
      const kw = daily / (sun * 0.8);
      const panelKw = num(v, "panelW") / 1000;
      const panels = panelKw > 0 ? ceilQty(kw / panelKw) : 0;
      const batteryAh =
        str(v, "stype") === "ongrid" ? 0 : (daily * num(v, "backup") * 1000) / 48 / 0.8;
      const cost = kw * num(v, "costPerKw");
      const yearlySaving = num(v, "units") * 12 * num(v, "unitRate");
      return {
        kw,
        panels,
        roofSqft: panels * 22,
        batteryAh,
        cost,
        yearlySaving,
        paybackYears: yearlySaving > 0 ? cost / yearlySaving : 0,
      };
    },
    outputs: [
      primaryOut("kw", "System size", "सिस्टम का साइज़", {
        unitEn: "kW",
        unitHi: "kW",
        precision: 2,
      }),
      intOut("panels", "Panels", "पैनल", { unitEn: "nos", unitHi: "नग", group: "main" }),
      out("roofSqft", "Roof area needed", "छत चाहिए", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 0,
      }),
      out("batteryAh", "Battery bank (48 V)", "बैटरी बैंक (48 V)", {
        unitEn: "Ah",
        unitHi: "Ah",
        precision: 0,
        showIf: (_v, o) => (o.batteryAh ?? 0) > 0,
      }),
      moneyOut("cost", "Approximate cost", "अनुमानित कीमत"),
      moneyOut("yearlySaving", "Yearly saving", "सालाना बचत"),
      out("paybackYears", "Payback", "पैसा वसूल", {
        unitEn: "years",
        unitHi: "साल",
        precision: 1,
        group: "check",
      }),
    ],
    formula: [
      "kW = daily units ÷ (sun hours × 0.8 derating)",
      "panels = ⌈kW ÷ panel kW⌉ · roof ≈ 22 sqft per panel",
    ],
    notesEn:
      "The 0.8 derating covers dust, heat and inverter losses — in Rajasthan summer heat, dust matters more than the derating suggests.",
    notesHi:
      "0.8 का घटाव धूल, गर्मी और इन्वर्टर के नुकसान के लिए है — राजस्थान की गर्मी में धूल का असर इससे भी ज़्यादा होता है।",
  },
  {
    id: "solar-water-heater",
    category: "mep",
    nameEn: "Solar water heater",
    nameHi: "सोलर वॉटर हीटर",
    keywords: ["solar water heater", "geyser", "गीज़र", "lpd", "hot water"],
    fields: [
      count("people", "Number of users", "उपयोग करने वाले", 4),
      numField("perPerson", "Litres per person", "प्रति व्यक्ति लीटर", {
        default: 40,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
      select(
        "collector",
        "Collector type",
        "कलेक्टर का प्रकार",
        opts(
          ["etc", "ETC (glass tubes)", "ETC (काँच की नली)"],
          ["fpc", "FPC (flat plate)", "FPC (सपाट प्लेट)"],
        ),
        "etc",
      ),
    ],
    compute: (v) => {
      const lpd = num(v, "people") * num(v, "perPerson");
      // ETC ≈ 1 m² per 60 LPD; FPC ≈ 1 m² per 50 LPD.
      const perM2 = str(v, "collector") === "etc" ? 60 : 50;
      return {
        lpd,
        collectorM2: lpd / perM2,
        tankLitres: ceilQty(lpd / 100) * 100,
        tubes: str(v, "collector") === "etc" ? ceilQty(lpd / 10) : 0,
      };
    },
    outputs: [
      primaryOut("lpd", "Capacity", "क्षमता", { unitEn: "LPD", unitHi: "लीटर/दिन", precision: 0 }),
      out("collectorM2", "Collector area", "कलेक्टर का क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "main",
      }),
      out("tankLitres", "Tank size", "टंकी का साइज़", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "main",
      }),
      intOut("tubes", "ETC tubes", "ETC नली", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.tubes ?? 0) > 0,
      }),
    ],
    formula: [
      "LPD = users × litres per person (40 is the usual figure)",
      "collector = LPD ÷ 60 (ETC) or ÷ 50 (FPC)",
    ],
    notesEn:
      "Systems are sold in 100/200/300 LPD steps, so the tank above is rounded up to the next standard size.",
    notesHi: "सिस्टम 100/200/300 लीटर/दिन में मिलते हैं, इसलिए ऊपर टंकी अगले मानक साइज़ तक बढ़ाई गई है।",
  },
  {
    id: "electrical-load",
    category: "mep",
    nameEn: "Electrical load & cable",
    nameHi: "बिजली का भार और तार",
    keywords: ["load", "भार", "electrical", "बिजली", "cable", "तार", "mcb", "ampere", "kw"],
    fields: [
      {
        key: "appliances",
        labelEn: "Appliances",
        labelHi: "उपकरण",
        type: "rows",
        columns: [
          {
            key: "name",
            labelEn: "Appliance",
            labelHi: "उपकरण",
            type: "text",
            default: "",
            wide: true,
          },
          { key: "watts", labelEn: "Watts", labelHi: "वाट", type: "number", default: 0 },
          { key: "count", labelEn: "Count", labelHi: "संख्या", type: "number", default: 1 },
        ],
      },
      select(
        "phase",
        "Supply",
        "सप्लाई",
        opts(
          ["1", "Single phase 230 V", "सिंगल फेज़ 230 V"],
          ["3", "Three phase 415 V", "थ्री फेज़ 415 V"],
        ),
        "1",
      ),
      numField("pf", "Power factor", "पावर फैक्टर", { default: 0.8 }),
      pct("diversity", "Diversity factor", "डाइवर्सिटी फैक्टर", 70),
      dim("run", "Cable run length", "तार की लंबाई", { defaultUnit: "m", default: 20 }),
    ],
    compute: (v) => {
      const watts = rowSum(rows(v, "appliances"), "watts", "count");
      const diversified = (watts * num(v, "diversity")) / 100;
      const pf = num(v, "pf") || 0.8;
      const three = str(v, "phase") === "3";
      const amps = three ? diversified / (Math.sqrt(3) * 415 * pf) : diversified / (230 * pf);
      const mcbSizes = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100];
      const mcb = mcbSizes.find((m) => m >= amps * 1.25) ?? 100;
      // Copper: roughly 6 A per mm² for enclosed domestic wiring.
      const cableSizes = [1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50];
      const cable = cableSizes.find((c) => c * 6 >= amps) ?? 50;
      // V = I·R·L; copper resistivity 0.0172 Ω·mm²/m, out and back.
      const drop = (2 * 0.0172 * num(v, "run") * amps) / cable;
      return {
        totalKw: watts / 1000,
        diversifiedKw: diversified / 1000,
        amps,
        mcb,
        cable,
        dropVolts: drop,
        dropPct: three ? (drop / 415) * 100 : (drop / 230) * 100,
      };
    },
    outputs: [
      primaryOut("amps", "Current", "करंट", { unitEn: "A", unitHi: "एम्पियर", precision: 1 }),
      out("totalKw", "Connected load", "जुड़ा हुआ भार", {
        unitEn: "kW",
        unitHi: "kW",
        precision: 2,
        group: "main",
      }),
      out("diversifiedKw", "Diversified load", "डाइवर्सिफाइड भार", {
        unitEn: "kW",
        unitHi: "kW",
        precision: 2,
        group: "main",
      }),
      intOut("mcb", "MCB rating", "एम.सी.बी. रेटिंग", { unitEn: "A", unitHi: "एम्पियर" }),
      out("cable", "Cable size", "तार का साइज़", {
        unitEn: "sq mm",
        unitHi: "वर्ग मिमी",
        precision: 1,
      }),
      out("dropVolts", "Voltage drop", "वोल्टेज ड्रॉप", {
        unitEn: "V",
        unitHi: "वोल्ट",
        precision: 2,
        group: "check",
      }),
      out("dropPct", "Voltage drop", "वोल्टेज ड्रॉप", {
        unitEn: "%",
        unitHi: "%",
        precision: 2,
        group: "check",
      }),
    ],
    formula: [
      "single phase: I = W ÷ (230 × pf) · three phase: I = W ÷ (√3 × 415 × pf)",
      "MCB ≥ 1.25 × current · cable ≈ 6 A per sq mm (copper, enclosed)",
      "voltage drop = 2 × 0.0172 × length × current ÷ cable sq mm",
    ],
    notesEn:
      "A sizing estimate only. Voltage drop should stay under 3%; if it does not, go one cable size up. Final wiring must be signed off by a licensed electrician.",
    notesHi:
      "सिर्फ़ अनुमान है। वोल्टेज ड्रॉप 3% से नीचे रहना चाहिए; न रहे तो तार एक साइज़ बड़ा करें। असली वायरिंग लाइसेंसी इलेक्ट्रीशियन से ही कराएँ।",
  },
  {
    id: "anti-termite",
    category: "mep",
    nameEn: "Anti-termite treatment",
    nameHi: "दीमक का इलाज",
    keywords: ["termite", "दीमक", "anti termite", "chemical", "pre construction"],
    fields: [
      areaField("area", "Plinth area", "प्लिंथ क्षेत्रफल"),
      select(
        "stage",
        "Stage",
        "चरण",
        opts(
          ["pre", "Pre-construction", "निर्माण से पहले"],
          ["post", "Post-construction", "निर्माण के बाद"],
        ),
        "pre",
      ),
      pct("concentration", "Chemical concentration", "केमिकल की सघनता", 1),
      numField("coverage", "Emulsion per m²", "प्रति वर्ग मीटर इमल्शन", {
        default: 5,
        suffixEn: "litre",
        suffixHi: "लीटर",
      }),
      rate("rateLitre", "Chemical rate per litre", "केमिकल रेट प्रति लीटर", {
        suffixEn: "₹/L",
        suffixHi: "₹/लीटर",
      }),
    ],
    compute: (v) => {
      const emulsion = num(v, "area") * num(v, "coverage") * (str(v, "stage") === "post" ? 1.5 : 1);
      const chemical = (emulsion * num(v, "concentration")) / 100;
      return {
        emulsionL: emulsion,
        chemicalL: chemical,
        waterL: emulsion - chemical,
        cost: chemical * num(v, "rateLitre"),
      };
    },
    outputs: [
      primaryOut("chemicalL", "Chemical", "केमिकल", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 2,
      }),
      out("emulsionL", "Emulsion (total spray)", "इमल्शन (कुल छिड़काव)", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
        group: "main",
      }),
      out("waterL", "Water", "पानी", { unitEn: "litre", unitHi: "लीटर", precision: 0 }),
      moneyOut("cost", "Chemical cost", "केमिकल का खर्चा"),
    ],
    formula: [
      "emulsion = plinth area × litres per m² (×1.5 post-construction)",
      "chemical = emulsion × concentration%",
    ],
    notesEn:
      "IS 6313 uses 5 litres of emulsion per m² at 1% concentration for pre-construction work.",
    notesHi: "IS 6313 के अनुसार निर्माण से पहले 1% सघनता पर 5 लीटर इमल्शन प्रति वर्ग मीटर लगता है।",
  },
  {
    id: "air-circulation",
    category: "mep",
    nameEn: "Ventilation / air changes",
    nameHi: "हवा की आवाजाही",
    keywords: ["ventilation", "हवा", "exhaust", "cfm", "air changes", "fan"],
    fields: [
      dim("length", "Room length", "कमरे की लंबाई"),
      dim("width", "Room width", "कमरे की चौड़ाई"),
      dim("height", "Room height", "कमरे की ऊंचाई", { default: 10 }),
      select(
        "rtype",
        "Room type",
        "कमरे का प्रकार",
        opts(
          ["living", "Living room — 6 ACH", "बैठक — 6 ACH"],
          ["bedroom", "Bedroom — 5 ACH", "सोने का कमरा — 5 ACH"],
          ["kitchen", "Kitchen — 15 ACH", "रसोई — 15 ACH"],
          ["toilet", "Toilet — 12 ACH", "शौचालय — 12 ACH"],
          ["workshop", "Workshop — 10 ACH", "वर्कशॉप — 10 ACH"],
        ),
        "kitchen",
      ),
      numField("achOverride", "Air changes per hour", "प्रति घंटा हवा बदलाव", {
        helpEn: "Leave blank for the room-type default",
        helpHi: "खाली छोड़ें तो कमरे का डिफ़ॉल्ट लगेगा",
      }),
    ],
    compute: (v) => {
      const m3 = num(v, "length") * num(v, "width") * num(v, "height");
      const ach =
        num(v, "achOverride") ||
        ({ living: 6, bedroom: 5, kitchen: 15, toilet: 12, workshop: 10 }[str(v, "rtype")] ?? 6);
      const cmh = m3 * ach;
      const cfm = cmh * 0.588578;
      // Typical exhaust fan throughput ≈ 25 CFM per inch of blade diameter.
      return { volumeM3: m3, ach, cmh, cfm, fanInches: ceilQty(cfm / 25) };
    },
    outputs: [
      primaryOut("cfm", "Airflow needed", "ज़रूरी हवा", {
        unitEn: "CFM",
        unitHi: "CFM",
        precision: 0,
      }),
      out("cmh", "Airflow needed", "ज़रूरी हवा", {
        unitEn: "m³/hr",
        unitHi: "घन मी/घंटा",
        precision: 0,
        group: "main",
      }),
      out("volumeM3", "Room volume", "कमरे का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "check",
      }),
      out("ach", "Air changes used", "लगाया गया बदलाव", {
        unitEn: "/hr",
        unitHi: "/घंटा",
        precision: 0,
        group: "check",
      }),
      intOut("fanInches", "Exhaust fan size", "एग्ज़ॉस्ट फैन का साइज़", {
        unitEn: "inch",
        unitHi: "इंच",
      }),
    ],
    formula: ["airflow = room volume × air changes per hour", "CFM = m³/hr × 0.5886"],
    notesEn:
      "Fan sizing is a rough throughput rule (≈25 CFM per inch of blade). Check the fan’s own rating before buying.",
    notesHi: "फैन का साइज़ मोटा नियम है (लगभग 25 CFM प्रति इंच पंखा)। खरीदने से पहले फैन की अपनी रेटिंग देख लें।",
  },
  {
    id: "dugouts",
    category: "mep",
    nameEn: "Dugout / pond",
    nameHi: "तालाब / डिग्गी",
    useEn: "A tapering pit — the prismoidal formula, not a box.",
    useHi: "ढलान वाला गड्ढा — डिब्बे का नहीं, प्रिज़्मॉइडल सूत्र।",
    keywords: ["pond", "तालाब", "diggi", "डिग्गी", "dugout", "tank", "farm pond"],
    fields: [
      dim("topL", "Top length", "ऊपर की लंबाई", { defaultUnit: "m", default: 20 }),
      dim("topW", "Top width", "ऊपर की चौड़ाई", { defaultUnit: "m", default: 15 }),
      dim("botL", "Bottom length", "नीचे की लंबाई", { defaultUnit: "m", default: 14 }),
      dim("botW", "Bottom width", "नीचे की चौड़ाई", { defaultUnit: "m", default: 9 }),
      dim("depth", "Depth", "गहराई", { defaultUnit: "m", default: 3 }),
      numField("bulking", "Bulking factor", "फूलने का फैक्टर", { default: 1.25 }),
    ],
    compute: (v) => {
      const at = num(v, "topL") * num(v, "topW");
      const ab = num(v, "botL") * num(v, "botW");
      const am = ((num(v, "topL") + num(v, "botL")) / 2) * ((num(v, "topW") + num(v, "botW")) / 2);
      // Prismoidal: V = (h/6)(A_top + 4·A_mid + A_bottom).
      const vol = (num(v, "depth") / 6) * (at + 4 * am + ab);
      const bulked = vol * (num(v, "bulking") || 1);
      return {
        volumeM3: vol,
        litres: vol * 1000,
        brass: toBrass(vol),
        bulkedM3: bulked,
        trips: ceilQty(bulked / (CONST.CFT_M3 * 600)),
      };
    },
    outputs: [
      primaryOut("litres", "Water capacity", "पानी की क्षमता", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 0,
      }),
      out("volumeM3", "Excavation volume", "खुदाई का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("brass", "Excavation volume", "खुदाई का घनफल", { unitEn: "brass", unitHi: "ब्रास" }),
      out("bulkedM3", "Bulked spoil", "फूली हुई मिट्टी", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      intOut("trips", "Trips (600 cft)", "फेरे (600 घन फुट)", { unitEn: "trips", unitHi: "फेरे" }),
    ],
    formula: ["V = (h/6) × (A_top + 4 × A_mid + A_bottom)   [prismoidal]"],
    notesEn:
      "Treating a tapering pit as a box overstates it badly — the prismoidal formula is what a measurement book expects.",
    notesHi:
      "ढलान वाले गड्ढे को डिब्बा मानने पर घनफल बहुत ज़्यादा आ जाता है — नाप-बही में प्रिज़्मॉइडल सूत्र ही चलता है।",
  },
  {
    id: "dam-construction",
    category: "mep",
    nameEn: "Check dam / small dam",
    nameHi: "चेक डैम / छोटा बांध",
    keywords: ["dam", "बांध", "check dam", "anicut", "nala bund", "water harvesting"],
    fields: [
      dim("length", "Dam length", "बांध की लंबाई", { defaultUnit: "m", default: 30 }),
      dim("height", "Dam height", "बांध की ऊंचाई", { defaultUnit: "m", default: 3 }),
      dim("topW", "Top width", "ऊपर की चौड़ाई", { defaultUnit: "m", default: 1 }),
      dim("botW", "Bottom width", "नीचे की चौड़ाई", { defaultUnit: "m", default: 3 }),
      select(
        "stype",
        "Section",
        "सेक्शन",
        opts(
          ["gravity", "Gravity (masonry/concrete)", "ग्रैविटी (चिनाई/कंक्रीट)"],
          ["earthen", "Earthen bund", "मिट्टी का बांध"],
        ),
        "gravity",
      ),
      rate("rateM3", "Rate per m³", "रेट प्रति घन मीटर", { suffixEn: "₹/m³", suffixHi: "₹/घन मीटर" }),
    ],
    compute: (v) => {
      const cs = ((num(v, "topW") + num(v, "botW")) / 2) * num(v, "height");
      const vol = cs * num(v, "length");
      return {
        csArea: cs,
        volumeM3: vol,
        brass: toBrass(vol),
        tonnes: (vol * (str(v, "stype") === "gravity" ? 2400 : 1800)) / 1000,
        cost: vol * num(v, "rateM3"),
      };
    },
    outputs: [
      primaryOut("volumeM3", "Body volume", "बांध का घनफल", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("brass", "Body volume", "बांध का घनफल", {
        unitEn: "brass",
        unitHi: "ब्रास",
        group: "main",
      }),
      out("csArea", "Cross-section area", "क्रॉस-सेक्शन क्षेत्रफल", {
        unitEn: "m²",
        unitHi: "वर्ग मीटर",
        precision: 2,
        group: "check",
      }),
      out("tonnes", "Material weight", "सामान का वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 1,
      }),
      moneyOut("cost", "Construction cost", "निर्माण का खर्चा"),
    ],
    formula: [
      "cross-section = (top + bottom width) ÷ 2 × height",
      "volume = cross-section × length",
    ],
    notesEn:
      "A quantity estimate for a trapezoidal section. Any dam that impounds water needs a designed section, a spillway and an approval — this is not that.",
    notesHi:
      "यह समलंब सेक्शन का मात्रा अनुमान है। पानी रोकने वाले किसी भी बांध के लिए डिज़ाइन किया सेक्शन, स्पिलवे और मंज़ूरी चाहिए — यह वह नहीं है।",
  },
  {
    id: "plum-concrete",
    category: "mep",
    nameEn: "Plum concrete",
    nameHi: "प्लम कंक्रीट",
    useEn: "Big stones displacing concrete in a mass pour.",
    useHi: "बड़े पत्थर डालकर कंक्रीट बचाना।",
    keywords: ["plum concrete", "प्लम", "boulder", "पत्थर", "mass concrete", "displacement"],
    fields: [
      volField("volume", "Total volume", "कुल घनफल"),
      pct("plumPct", "Plum stone share", "पत्थर का हिस्सा", 20),
      rate("stoneRate", "Stone rate per m³", "पत्थर का रेट प्रति घन मीटर", {
        suffixEn: "₹/m³",
        suffixHi: "₹/घन मीटर",
      }),
      rate("concreteRate", "Concrete rate per m³", "कंक्रीट का रेट प्रति घन मीटर", {
        suffixEn: "₹/m³",
        suffixHi: "₹/घन मीटर",
      }),
    ],
    compute: (v) => {
      const total = num(v, "volume");
      const plum = (total * num(v, "plumPct")) / 100;
      const conc = total - plum;
      const cost = plum * num(v, "stoneRate") + conc * num(v, "concreteRate");
      const withoutPlum = total * num(v, "concreteRate");
      return {
        plumM3: plum,
        concreteM3: conc,
        plumTonne: (plum * 2600) / 1000,
        cost,
        saving: Math.max(withoutPlum - cost, 0),
      };
    },
    outputs: [
      primaryOut("concreteM3", "Concrete needed", "कंक्रीट चाहिए", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
      }),
      out("plumM3", "Plum stone", "प्लम पत्थर", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("plumTonne", "Plum stone weight", "पत्थर का वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 1,
      }),
      moneyOut("cost", "Total cost", "कुल खर्चा"),
      moneyOut("saving", "Saving vs plain concrete", "सादे कंक्रीट से बचत"),
    ],
    formula: ["plum = total × plum%", "concrete = total − plum"],
    notesEn:
      "Codes usually cap plum at 20% by volume, with stones fully surrounded by concrete and none touching each other or the formwork.",
    notesHi:
      "नियमों में प्लम आमतौर पर 20% घनफल तक ही रखा जाता है, हर पत्थर पूरी तरह कंक्रीट में घिरा हो और आपस में या शटरिंग से न छुए।",
  },
  {
    id: "rail-construction",
    category: "mep",
    nameEn: "Rail track",
    nameHi: "रेल पटरी",
    keywords: ["rail", "रेल", "track", "sleeper", "ballast", "siding"],
    fields: [
      dim("length", "Track length", "पटरी की लंबाई", { defaultUnit: "m", default: 100 }),
      dim("sleeperSp", "Sleeper spacing", "स्लीपर की दूरी", { defaultUnit: "mm", default: 600 }),
      dim("ballastD", "Ballast depth", "बैलास्ट की गहराई", { defaultUnit: "mm", default: 300 }),
      dim("formationW", "Ballast width", "बैलास्ट की चौड़ाई", { defaultUnit: "m", default: 3.5 }),
      rate("sleeperRate", "Rate per sleeper", "रेट प्रति स्लीपर"),
    ],
    compute: (v) => {
      const sp = num(v, "sleeperSp");
      const sleepers = sp > 0 ? ceilQty(num(v, "length") / sp) + 1 : 0;
      const ballast = num(v, "length") * num(v, "formationW") * num(v, "ballastD");
      return {
        sleepers,
        ballastM3: ballast,
        ballastTonne: (ballast * 1600) / 1000,
        railLength: num(v, "length") * 2,
        fastenings: sleepers * 4,
        cost: sleepers * num(v, "sleeperRate"),
      };
    },
    outputs: [
      primaryOut("sleepers", "Sleepers", "स्लीपर", {
        format: "integer",
        precision: 0,
        unitEn: "nos",
        unitHi: "नग",
      }),
      out("ballastM3", "Ballast", "बैलास्ट", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("ballastTonne", "Ballast", "बैलास्ट", { unitEn: "tonne", unitHi: "टन", precision: 1 }),
      out("railLength", "Rail length (both rails)", "पटरी की लंबाई (दोनों)", {
        unitEn: "m",
        unitHi: "मीटर",
        precision: 1,
      }),
      intOut("fastenings", "Fastenings", "फास्टनिंग", { unitEn: "nos", unitHi: "नग" }),
      moneyOut("cost", "Sleeper cost", "स्लीपर का खर्चा"),
    ],
    formula: [
      "sleepers = ⌈length ÷ spacing⌉ + 1",
      "ballast = length × width × depth",
      "fastenings = sleepers × 4",
    ],
    notesEn:
      "Indian Railways uses roughly 1540–1660 sleepers per km of broad gauge — 600 mm spacing lands in that range.",
    notesHi:
      "भारतीय रेल में ब्रॉड गेज पर लगभग 1540–1660 स्लीपर प्रति किमी लगते हैं — 600 मिमी की दूरी उसी सीमा में आती है।",
  },
];
