/**
 * I. COST, BOQ & COMMERCIAL — the Owner's calculators.
 *
 * ⚠️ FOUR OF THESE ARE OWNER-ONLY (`roles: ['OWNER']`): contractor rate, running bill,
 * profit margin and loan interest. Per the spec's role table the Site Manager sees the
 * whole catalogue EXCEPT those — they are the owner's commercial position, not site
 * information, and putting a margin calculator on the SM's phone changes what he can
 * infer about every rate he is given.
 */
import { ceilQty, toSqft } from "../constants";
import { flag, num, rowSum, rows, str, type Calculator } from "../types";
import {
  areaField,
  count,
  days,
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
} from "./shared";

/** ₹ per sqft by quality — a starting point, editable, and stated as such in the note. */
const QUALITY_RATE: Record<string, number> = {
  economy: 1400,
  standard: 1800,
  premium: 2400,
  luxury: 3200,
};
const CITY_FACTOR: Record<string, number> = { tier1: 1.2, tier2: 1, tier3: 0.9 };

/** Phase split of a residential build. Editable per project is a later round; these are the norms. */
const PHASES: { key: string; en: string; hi: string; pct: number }[] = [
  { key: "foundation", en: "Foundation", hi: "नींव", pct: 12 },
  { key: "structure", en: "Structure", hi: "ढांचा", pct: 32 },
  { key: "masonry", en: "Masonry", hi: "चिनाई", pct: 12 },
  { key: "finishing", en: "Finishing", hi: "फिनिशिंग", pct: 28 },
  { key: "mep", en: "Electrical + plumbing", hi: "बिजली + प्लंबिंग", pct: 16 },
];

const TRADES = opts(
  ["mason", "Mason", "राजमिस्त्री"],
  ["helper", "Helper", "बेलदार"],
  ["barbender", "Bar bender", "सरिया बाइंडर"],
  ["carpenter", "Carpenter", "बढ़ई"],
  ["painter", "Painter", "पेंटर"],
  ["plumber", "Plumber", "प्लंबर"],
  ["electrician", "Electrician", "बिजली मिस्त्री"],
  ["tiler", "Tiler", "टाइल मिस्त्री"],
);

/** Typical daily output per skilled worker, by work type — drives crew sizing. */
const OUTPUT_PER_DAY: Record<
  string,
  { qty: number; unitEn: string; unitHi: string; helpers: number }
> = {
  brickwork: { qty: 1.5, unitEn: "m³", unitHi: "घन मीटर", helpers: 2 },
  plaster: { qty: 10, unitEn: "m²", unitHi: "वर्ग मीटर", helpers: 1 },
  tiling: { qty: 12, unitEn: "m²", unitHi: "वर्ग मीटर", helpers: 1 },
  concrete: { qty: 3, unitEn: "m³", unitHi: "घन मीटर", helpers: 3 },
  painting: { qty: 40, unitEn: "m²", unitHi: "वर्ग मीटर", helpers: 0.5 },
  steel: { qty: 150, unitEn: "kg", unitHi: "किलो", helpers: 1 },
  excavation: { qty: 3, unitEn: "m³", unitHi: "घन मीटर", helpers: 0 },
};

export const COST: Calculator[] = [
  {
    id: "construction-cost",
    category: "cost",
    nameEn: "Construction cost estimator",
    nameHi: "निर्माण लागत का अनुमान",
    useEn: "The number every owner asks first: what will this building cost?",
    useHi: "हर मालिक का पहला सवाल: इस इमारत में कितना लगेगा?",
    keywords: ["cost", "खर्चा", "estimate", "anuman", "per sqft", "budget", "lagat", "लागत"],
    fields: [
      areaField("area", "Built-up area (per floor)", "बिल्ट-अप क्षेत्रफल (प्रति मंज़िल)"),
      count("floors", "Number of floors", "मंज़िलों की संख्या", 1),
      select(
        "quality",
        "Quality",
        "क्वालिटी",
        opts(
          ["economy", "Economy", "साधारण"],
          ["standard", "Standard", "मानक"],
          ["premium", "Premium", "प्रीमियम"],
          ["luxury", "Luxury", "लग्ज़री"],
        ),
        "standard",
      ),
      rate("customRate", "Your own ₹ per sqft", "आपका अपना ₹ प्रति वर्ग फुट", {
        suffixEn: "₹/sqft",
        suffixHi: "₹/वर्ग फुट",
        helpEn: "Leave blank to use the quality default",
        helpHi: "खाली छोड़ें तो क्वालिटी का डिफ़ॉल्ट लगेगा",
      }),
      select(
        "city",
        "City tier",
        "शहर का दर्जा",
        opts(
          ["tier1", "Metro", "महानगर"],
          ["tier2", "Tier 2", "टियर 2"],
          ["tier3", "Tier 3 / town", "टियर 3 / कस्बा"],
        ),
        "tier2",
      ),
      toggle("compound", "Include compound wall", "चारदीवारी शामिल करें", "no"),
      pct("compoundPct", "Compound wall share", "चारदीवारी का हिस्सा", 5, {
        showIf: (v) => flag(v, "compound"),
      }),
    ],
    compute: (v) => {
      const sqft = toSqft(num(v, "area")) * num(v, "floors");
      const base = num(v, "customRate") || QUALITY_RATE[str(v, "quality")] || 1800;
      const perSqft = base * (CITY_FACTOR[str(v, "city")] ?? 1);
      const core = sqft * perSqft;
      const compound = flag(v, "compound") ? (core * num(v, "compoundPct")) / 100 : 0;
      const total = core + compound;
      const phase: Record<string, number> = {};
      for (const p of PHASES) phase[p.key] = (core * p.pct) / 100;
      return {
        total,
        perSqft: sqft > 0 ? total / sqft : 0,
        totalSqft: sqft,
        compound,
        material: total * 0.6,
        labour: total * 0.4,
        ...phase,
      };
    },
    outputs: [
      primaryOut("total", "Total cost", "कुल खर्चा", { format: "currency", precision: 0 }),
      out("perSqft", "Cost per sqft", "खर्चा प्रति वर्ग फुट", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("totalSqft", "Total built-up area", "कुल बिल्ट-अप क्षेत्रफल", {
        unitEn: "sqft",
        unitHi: "वर्ग फुट",
        precision: 0,
        group: "check",
      }),
      ...PHASES.map((p) => moneyOut(p.key, p.en, p.hi)),
      moneyOut("compound", "Compound wall", "चारदीवारी"),
      moneyOut("material", "Material share (60%)", "सामान का हिस्सा (60%)"),
      moneyOut("labour", "Labour share (40%)", "मज़दूरी का हिस्सा (40%)"),
    ],
    formula: [
      "total = built-up sqft × floors × ₹/sqft × city factor",
      "phases: foundation 12% · structure 32% · masonry 12% · finishing 28% · MEP 16%",
    ],
    notesEn:
      "Rates are indicative starting points (economy ₹1400 · standard ₹1800 · premium ₹2400 · luxury ₹3200 per sqft). Type your OWN ₹/sqft above for a real estimate — nothing beats your last completed job.",
    notesHi:
      "ये रेट सिर्फ़ शुरुआती अंदाज़ा हैं (साधारण ₹1400 · मानक ₹1800 · प्रीमियम ₹2400 · लग्ज़री ₹3200 प्रति वर्ग फुट)। सही अनुमान के लिए ऊपर अपना ₹/वर्ग फुट डालें — आपके पिछले काम का रेट सबसे सही रहेगा।",
  },
  {
    id: "boq-builder",
    category: "cost",
    nameEn: "Bill of Quantities",
    nameHi: "बिल ऑफ़ क्वांटिटी (BOQ)",
    useEn: "Line items with quantity and rate → subtotal, GST, grand total.",
    useHi: "आइटम, मात्रा और रेट → उप-योग, जीएसटी, कुल योग।",
    keywords: ["boq", "बीओक्यू", "bill of quantities", "estimate", "items", "tender"],
    fields: [
      {
        key: "items",
        labelEn: "Items",
        labelHi: "आइटम",
        type: "rows",
        columns: [
          {
            key: "desc",
            labelEn: "Description",
            labelHi: "विवरण",
            type: "text",
            default: "",
            wide: true,
          },
          { key: "unit", labelEn: "Unit", labelHi: "यूनिट", type: "text", default: "" },
          { key: "qty", labelEn: "Qty", labelHi: "मात्रा", type: "number", default: 0 },
          { key: "rate", labelEn: "Rate", labelHi: "रेट", type: "number", default: 0 },
        ],
      },
      pct("gst", "GST", "जीएसटी", 18),
      pct("overhead", "Overhead", "ओवरहेड", 0),
    ],
    compute: (v) => {
      const list = rows(v, "items");
      const subtotal = rowSum(list, "qty", "rate");
      const overhead = (subtotal * num(v, "overhead")) / 100;
      const gst = ((subtotal + overhead) * num(v, "gst")) / 100;
      return { lines: list.length, subtotal, overhead, gst, total: subtotal + overhead + gst };
    },
    outputs: [
      primaryOut("total", "Grand total", "कुल योग", { format: "currency", precision: 0 }),
      out("subtotal", "Subtotal", "उप-योग", { format: "currency", precision: 0, group: "cost" }),
      moneyOut("overhead", "Overhead", "ओवरहेड"),
      out("gst", "GST", "जीएसटी", { format: "currency", precision: 0, group: "cost" }),
      intOut("lines", "Line items", "आइटम", { unitEn: "nos", unitHi: "नग", group: "check" }),
    ],
    formula: ["line amount = qty × rate", "total = Σ lines + overhead + GST"],
    notesEn:
      "Run the quantity calculators first, then bring their primary numbers in as lines here. Save the result to keep the BOQ in your history.",
    notesHi:
      "पहले मात्रा वाले कैलकुलेटर चलाएँ, फिर उनके मुख्य आँकड़े यहाँ लाइन में डालें। सेव करने पर BOQ आपके इतिहास में रहेगा।",
  },
  {
    id: "labour-cost",
    category: "cost",
    nameEn: "Labour cost",
    nameHi: "मज़दूरी का खर्चा",
    keywords: ["labour", "मज़दूरी", "majduri", "wages", "trades", "mistri"],
    fields: [
      {
        key: "crew",
        labelEn: "Trades",
        labelHi: "काम",
        type: "rows",
        columns: [
          {
            key: "trade",
            labelEn: "Trade",
            labelHi: "काम",
            type: "select",
            options: TRADES,
            default: "mason",
            wide: true,
          },
          { key: "persons", labelEn: "Persons", labelHi: "लोग", type: "number", default: 1 },
          { key: "days", labelEn: "Days", labelHi: "दिन", type: "number", default: 1 },
          { key: "rate", labelEn: "Daily rate", labelHi: "रोज़ का रेट", type: "number", default: 0 },
        ],
      },
    ],
    compute: (v) => {
      const list = rows(v, "crew");
      return {
        total: rowSum(list, "persons", "days", "rate"),
        manDays: rowSum(list, "persons", "days"),
        trades: list.length,
        avgRate:
          rowSum(list, "persons", "days") > 0
            ? rowSum(list, "persons", "days", "rate") / rowSum(list, "persons", "days")
            : 0,
      };
    },
    outputs: [
      primaryOut("total", "Total labour cost", "कुल मज़दूरी", { format: "currency", precision: 0 }),
      out("manDays", "Total man-days", "कुल मज़दूर-दिन", { precision: 1, group: "main" }),
      out("avgRate", "Average daily rate", "औसत रोज़ का रेट", {
        format: "currency",
        precision: 0,
        group: "check",
      }),
      intOut("trades", "Trades", "काम", { unitEn: "nos", unitHi: "नग", group: "check" }),
    ],
    formula: ["per trade = persons × days × daily rate", "total = Σ trades"],
    notesEn:
      "Cross-check the man-days against the Hajiri (attendance) records for the same period — a gap is either unrecorded attendance or a padded estimate.",
    notesHi:
      "इन मज़दूर-दिनों को उसी अवधि की हाज़िरी से मिलाएँ — अंतर हो तो या तो हाज़िरी दर्ज नहीं हुई या अनुमान बढ़ा हुआ है।",
  },
  {
    id: "labour-productivity",
    category: "cost",
    nameEn: "Crew size / duration",
    nameHi: "कितने मज़दूर / कितने दिन",
    useEn: "How long a quantity of work takes, and how many hands finish it by a date.",
    useHi: "इतना काम कितने दिन में होगा, और तय तारीख तक कितने लोग चाहिए।",
    keywords: ["productivity", "crew", "duration", "kitne din", "कितने दिन", "planning", "schedule"],
    fields: [
      select(
        "work",
        "Work type",
        "काम का प्रकार",
        opts(
          ["brickwork", "Brickwork (m³)", "चिनाई (घन मी)"],
          ["plaster", "Plaster (m²)", "प्लास्टर (वर्ग मी)"],
          ["tiling", "Tiling (m²)", "टाइल (वर्ग मी)"],
          ["concrete", "Concrete (m³)", "कंक्रीट (घन मी)"],
          ["painting", "Painting (m²)", "पेंट (वर्ग मी)"],
          ["steel", "Steel binding (kg)", "सरिया बाँधना (किलो)"],
          ["excavation", "Excavation (m³)", "खुदाई (घन मी)"],
        ),
        "brickwork",
      ),
      numField("qty", "Quantity", "मात्रा", { default: 0 }),
      numField("outputOverride", "Output per person per day", "एक व्यक्ति एक दिन में", {
        helpEn: "Leave blank to use the standard for this work",
        helpHi: "खाली छोड़ें तो इस काम का मानक लगेगा",
      }),
      count("crew", "Available crew", "उपलब्ध मज़दूर", 4),
      days("target", "Target days", "लक्ष्य के दिन", 0),
    ],
    compute: (v) => {
      const std = OUTPUT_PER_DAY[str(v, "work")] ?? OUTPUT_PER_DAY.brickwork!;
      const perDay = num(v, "outputOverride") || std.qty;
      const qty = num(v, "qty");
      const masonDays = perDay > 0 ? qty / perDay : 0;
      const crew = num(v, "crew");
      const target = num(v, "target");
      return {
        masonDays,
        helperDays: masonDays * std.helpers,
        daysToFinish: crew > 0 ? masonDays / crew : 0,
        crewForTarget: target > 0 ? ceilQty(masonDays / target) : 0,
        outputUsed: perDay,
      };
    },
    outputs: [
      primaryOut("daysToFinish", "Days to finish", "कितने दिन लगेंगे", {
        unitEn: "days",
        unitHi: "दिन",
        precision: 1,
      }),
      out("masonDays", "Skilled man-days", "मिस्त्री-दिन", { precision: 1, group: "main" }),
      out("helperDays", "Helper man-days", "बेलदार-दिन", { precision: 1, group: "main" }),
      intOut("crewForTarget", "Crew needed for target", "लक्ष्य के लिए मज़दूर", {
        unitEn: "nos",
        unitHi: "नग",
        showIf: (_v, o) => (o.crewForTarget ?? 0) > 0,
      }),
      out("outputUsed", "Output used per person/day", "प्रति व्यक्ति/दिन मानी गई मात्रा", {
        precision: 1,
        group: "check",
      }),
    ],
    formula: ["man-days = quantity ÷ output per person per day", "days = man-days ÷ crew size"],
    notesEn:
      "Standard outputs: brickwork 1.5 m³ · plaster 10 m² · tiling 12 m² · concrete 3 m³ · painting 40 m² · steel 150 kg per skilled person per day. Yours will differ — override above.",
    notesHi:
      "मानक मात्रा: चिनाई 1.5 घन मी · प्लास्टर 10 वर्ग मी · टाइल 12 वर्ग मी · कंक्रीट 3 घन मी · पेंट 40 वर्ग मी · सरिया 150 किलो प्रति मिस्त्री प्रति दिन। आपकी अलग होगी — ऊपर बदल लें।",
  },
  {
    id: "material-cost",
    category: "cost",
    nameEn: "Material cost aggregator",
    nameHi: "सामान का कुल खर्चा",
    keywords: ["material cost", "सामान", "saman", "purchase", "total", "transport"],
    fields: [
      {
        key: "items",
        labelEn: "Materials",
        labelHi: "सामान",
        type: "rows",
        columns: [
          {
            key: "name",
            labelEn: "Material",
            labelHi: "सामान",
            type: "text",
            default: "",
            wide: true,
          },
          { key: "unit", labelEn: "Unit", labelHi: "यूनिट", type: "text", default: "" },
          { key: "qty", labelEn: "Qty", labelHi: "मात्रा", type: "number", default: 0 },
          { key: "rate", labelEn: "Rate", labelHi: "रेट", type: "number", default: 0 },
        ],
      },
      rate("transport", "Transport", "भाड़ा"),
      pct("gst", "GST", "जीएसटी", 18),
    ],
    compute: (v) => {
      const list = rows(v, "items");
      const subtotal = rowSum(list, "qty", "rate");
      const withTransport = subtotal + num(v, "transport");
      const gst = (withTransport * num(v, "gst")) / 100;
      return { lines: list.length, subtotal, gst, total: withTransport + gst };
    },
    outputs: [
      primaryOut("total", "Grand total", "कुल योग", { format: "currency", precision: 0 }),
      out("subtotal", "Materials subtotal", "सामान का उप-योग", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("gst", "GST", "जीएसटी", { format: "currency", precision: 0, group: "cost" }),
      intOut("lines", "Line items", "आइटम", { unitEn: "nos", unitHi: "नग", group: "check" }),
    ],
    formula: ["total = Σ (qty × rate) + transport, then + GST"],
    notesEn:
      "GST is applied after transport — change the order if your supplier bills freight outside the tax invoice.",
    notesHi: "GST भाड़े के बाद लगाया गया है — सप्लायर अलग बिल करता हो तो क्रम बदल लें।",
  },
  {
    id: "gst-calculator",
    category: "cost",
    nameEn: "GST on bills",
    nameHi: "बिल पर जीएसटी",
    keywords: ["gst", "जीएसटी", "tax", "cgst", "sgst", "igst", "inclusive", "exclusive"],
    fields: [
      rate("amount", "Amount", "राशि"),
      select(
        "gst",
        "GST rate",
        "जीएसटी दर",
        opts(["5", "5%", "5%"], ["12", "12%", "12%"], ["18", "18%", "18%"], ["28", "28%", "28%"]),
        "18",
      ),
      toggle("inclusive", "Amount already includes GST", "राशि में जीएसटी शामिल है", "no"),
      toggle("interstate", "Inter-state (IGST)", "अंतर-राज्यीय (IGST)", "no"),
    ],
    compute: (v) => {
      const rateP = Number(str(v, "gst")) || 18;
      const amount = num(v, "amount");
      const base = flag(v, "inclusive") ? amount / (1 + rateP / 100) : amount;
      const tax = base * (rateP / 100);
      const inter = flag(v, "interstate");
      return {
        base,
        tax,
        cgst: inter ? 0 : tax / 2,
        sgst: inter ? 0 : tax / 2,
        igst: inter ? tax : 0,
        total: base + tax,
      };
    },
    outputs: [
      primaryOut("total", "Total with GST", "जीएसटी सहित कुल", { format: "currency", precision: 2 }),
      out("base", "Base amount", "मूल राशि", { format: "currency", precision: 2, group: "main" }),
      out("tax", "Total GST", "कुल जीएसटी", { format: "currency", precision: 2, group: "cost" }),
      out("cgst", "CGST", "सीजीएसटी", {
        format: "currency",
        precision: 2,
        group: "cost",
        showIf: (_v, o) => (o.cgst ?? 0) > 0,
      }),
      out("sgst", "SGST", "एसजीएसटी", {
        format: "currency",
        precision: 2,
        group: "cost",
        showIf: (_v, o) => (o.sgst ?? 0) > 0,
      }),
      out("igst", "IGST", "आईजीएसटी", {
        format: "currency",
        precision: 2,
        group: "cost",
        showIf: (_v, o) => (o.igst ?? 0) > 0,
      }),
    ],
    formula: [
      "exclusive: tax = amount × rate",
      "inclusive: base = amount ÷ (1 + rate) ; tax = amount − base",
    ],
    notesEn:
      "Within one state GST splits equally into CGST and SGST; across states it is one IGST line.",
    notesHi: "एक ही राज्य में जीएसटी बराबर CGST और SGST में बँटता है; दूसरे राज्य में एक ही IGST लाइन बनती है।",
  },
  {
    id: "contractor-rate",
    category: "cost",
    nameEn: "Thekedari rate",
    nameHi: "ठेकेदारी रेट",
    useEn: "What to quote per unit, given your cost, overhead and the margin you want.",
    useHi: "लागत, ओवरहेड और चाहिए मुनाफ़े के हिसाब से प्रति यूनिट क्या रेट लगाएँ।",
    keywords: ["thekedari", "ठेकेदारी", "contractor", "quote", "rate", "margin", "tender"],
    roles: ["OWNER"],
    fields: [
      numField("qty", "Work quantity", "काम की मात्रा", { default: 1 }),
      rate("materialCost", "Material cost", "सामान का खर्चा"),
      rate("labourCost", "Labour cost", "मज़दूरी का खर्चा"),
      pct("overhead", "Overhead", "ओवरहेड", 10),
      pct("profit", "Profit", "मुनाफ़ा", 15),
    ],
    compute: (v) => {
      const cost = num(v, "materialCost") + num(v, "labourCost");
      const overhead = (cost * num(v, "overhead")) / 100;
      const withOverhead = cost + overhead;
      const profit = (withOverhead * num(v, "profit")) / 100;
      const quote = withOverhead + profit;
      const qty = num(v, "qty") || 1;
      return {
        costPrice: cost,
        overhead,
        profit,
        quote,
        ratePerUnit: quote / qty,
        marginPct: quote > 0 ? (profit / quote) * 100 : 0,
      };
    },
    outputs: [
      primaryOut("ratePerUnit", "Quoted rate per unit", "प्रति यूनिट रेट", {
        format: "currency",
        precision: 2,
      }),
      out("quote", "Total quote", "कुल कोटेशन", { format: "currency", precision: 0, group: "main" }),
      out("costPrice", "Cost price", "लागत", { format: "currency", precision: 0, group: "cost" }),
      moneyOut("overhead", "Overhead", "ओवरहेड"),
      moneyOut("profit", "Profit", "मुनाफ़ा"),
      out("marginPct", "Margin", "मार्जिन", {
        unitEn: "%",
        unitHi: "%",
        precision: 1,
        group: "check",
      }),
    ],
    formula: [
      "cost = material + labour",
      "quote = (cost + overhead) × (1 + profit%)",
      "rate = quote ÷ quantity",
    ],
    notesEn:
      "Margin and markup are not the same: a 15% markup on cost is a 13% margin on the quote. Both are shown.",
    notesHi:
      "मार्जिन और मार्कअप अलग हैं: लागत पर 15% मार्कअप कोटेशन पर 13% मार्जिन होता है। दोनों दिखाए गए हैं।",
  },
  {
    id: "running-bill",
    category: "cost",
    nameEn: "Running / RA bill",
    nameHi: "रनिंग / RA बिल",
    useEn: "Net payable on this bill after advance recovery, retention, TDS and GST.",
    useHi: "एडवांस कटौती, रिटेंशन, टीडीएस और जीएसटी के बाद इस बिल में कितना मिलेगा।",
    keywords: ["running bill", "ra bill", "retention", "tds", "advance recovery", "बिल"],
    roles: ["OWNER"],
    fields: [
      rate("workDone", "Work done value (cumulative)", "अब तक हुए काम की कीमत"),
      rate("previousPaid", "Previous bills paid", "पहले भुगतान हुआ"),
      pct("advanceRec", "Advance recovery", "एडवांस कटौती", 10),
      pct("retention", "Retention", "रिटेंशन", 5),
      pct("tds", "TDS", "टीडीएस", 2),
      pct("gst", "GST", "जीएसटी", 18),
    ],
    compute: (v) => {
      const gross = Math.max(num(v, "workDone") - num(v, "previousPaid"), 0);
      const advance = (gross * num(v, "advanceRec")) / 100;
      const retention = (gross * num(v, "retention")) / 100;
      const gst = (gross * num(v, "gst")) / 100;
      const tds = ((gross + gst) * num(v, "tds")) / 100;
      return {
        gross,
        gst,
        advance,
        retention,
        tds,
        deductions: advance + retention + tds,
        net: gross + gst - advance - retention - tds,
      };
    },
    outputs: [
      primaryOut("net", "Net payable", "शुद्ध देय", { format: "currency", precision: 0 }),
      out("gross", "Gross this bill", "इस बिल की कुल राशि", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("gst", "GST", "जीएसटी", { format: "currency", precision: 0, group: "cost" }),
      moneyOut("advance", "Advance recovery", "एडवांस कटौती"),
      moneyOut("retention", "Retention", "रिटेंशन"),
      moneyOut("tds", "TDS", "टीडीएस"),
      out("deductions", "Total deductions", "कुल कटौती", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
    ],
    formula: [
      "gross = cumulative work done − previously paid",
      "TDS is on (gross + GST); advance and retention are on gross",
      "net = gross + GST − advance − retention − TDS",
    ],
    notesEn:
      "Retention is held, not lost — it comes back at defect-liability close. Check your contract for the exact TDS base.",
    notesHi:
      "रिटेंशन रोका जाता है, कटता नहीं — डिफ़ेक्ट लायबिलिटी पूरी होने पर वापस मिलता है। TDS किस पर लगेगा, अनुबंध में देख लें।",
  },
  {
    id: "profit-margin",
    category: "cost",
    nameEn: "Profit & margin",
    nameHi: "मुनाफ़ा और मार्जिन",
    keywords: ["profit", "मुनाफ़ा", "margin", "markup", "break even"],
    roles: ["OWNER"],
    fields: [
      rate("value", "Project value", "प्रोजेक्ट की कीमत"),
      rate("cost", "Total cost", "कुल लागत"),
    ],
    compute: (v) => {
      const value = num(v, "value");
      const cost = num(v, "cost");
      const profit = value - cost;
      return {
        profit,
        marginPct: value > 0 ? (profit / value) * 100 : 0,
        markupPct: cost > 0 ? (profit / cost) * 100 : 0,
        breakEven: cost,
      };
    },
    outputs: [
      primaryOut("profit", "Profit", "मुनाफ़ा", { format: "currency", precision: 0 }),
      out("marginPct", "Margin (on value)", "मार्जिन (कीमत पर)", {
        unitEn: "%",
        unitHi: "%",
        precision: 1,
        group: "main",
      }),
      out("markupPct", "Markup (on cost)", "मार्कअप (लागत पर)", {
        unitEn: "%",
        unitHi: "%",
        precision: 1,
        group: "main",
      }),
      out("breakEven", "Break-even value", "बराबरी की कीमत", {
        format: "currency",
        precision: 0,
        group: "check",
      }),
    ],
    formula: ["profit = value − cost", "margin = profit ÷ value", "markup = profit ÷ cost"],
    notesEn:
      "Quoting on markup and reporting on margin is the most common way a contractor thinks he made more than he did.",
    notesHi:
      "मार्कअप पर रेट देना और मार्जिन में हिसाब लगाना — यही सबसे आम वजह है कि ठेकेदार को मुनाफ़ा ज़्यादा लगता है।",
  },
  {
    id: "emi-interest",
    category: "cost",
    nameEn: "Loan / advance interest",
    nameHi: "कर्ज़ / एडवांस पर ब्याज",
    keywords: ["emi", "ईएमआई", "loan", "interest", "byaj", "ब्याज", "flat", "reducing"],
    roles: ["OWNER"],
    fields: [
      rate("principal", "Principal", "मूलधन"),
      numField("rate", "Interest rate", "ब्याज दर", {
        default: 12,
        suffixEn: "% per year",
        suffixHi: "% सालाना",
      }),
      numField("months", "Tenure", "अवधि", { default: 12, suffixEn: "months", suffixHi: "महीने" }),
      select(
        "mode",
        "Type",
        "प्रकार",
        opts(["reducing", "Reducing balance", "घटती बकाया"], ["flat", "Flat", "फ्लैट"]),
        "reducing",
      ),
    ],
    compute: (v) => {
      const P = num(v, "principal");
      const n = num(v, "months");
      const annual = num(v, "rate");
      if (n <= 0 || P <= 0) return { emi: 0, interest: 0, total: 0, effectiveRate: 0 };
      if (str(v, "mode") === "flat") {
        const interest = (P * annual * (n / 12)) / 100;
        return {
          emi: (P + interest) / n,
          interest,
          total: P + interest,
          effectiveRate: annual * 1.8,
        };
      }
      const r = annual / 12 / 100;
      const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      return { emi, interest: emi * n - P, total: emi * n, effectiveRate: annual };
    },
    outputs: [
      primaryOut("emi", "Monthly EMI", "महीने की किस्त", { format: "currency", precision: 0 }),
      out("interest", "Total interest", "कुल ब्याज", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("total", "Total payable", "कुल देय", { format: "currency", precision: 0, group: "main" }),
      out("effectiveRate", "Effective annual rate", "असली सालाना दर", {
        unitEn: "%",
        unitHi: "%",
        precision: 1,
        group: "check",
      }),
    ],
    formula: [
      "reducing: EMI = P·r·(1+r)ⁿ ÷ ((1+r)ⁿ − 1),  r = annual ÷ 12 ÷ 100",
      "flat: interest = P × rate × years ; EMI = (P + interest) ÷ months",
    ],
    notesEn:
      'A "flat" rate costs roughly 1.8× what the same number costs on reducing balance — that is why lenders quote it.',
    notesHi: '"फ्लैट" दर घटती बकाया वाली उसी दर से लगभग 1.8 गुना महँगी पड़ती है — इसीलिए वही बताई जाती है।',
  },
];
