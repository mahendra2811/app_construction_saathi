/**
 * K. LABOUR & WAGES — the calculators that sit next to Hajiri (attendance).
 *
 * ⚠️ PF/ESI rates and thresholds change. This file states them as INDICATIVE and the
 * note says so on the screen, because a wage figure a worker is shown becomes a wage
 * figure a worker expects.
 */
import { num, rowSum, rows, str, type Calculator } from "../types";
import {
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
import { flag } from "../types";

const TRADES = opts(
  ["mason", "Mason", "राजमिस्त्री"],
  ["helper", "Helper", "बेलदार"],
  ["barbender", "Bar bender", "सरिया बाइंडर"],
  ["carpenter", "Carpenter", "बढ़ई"],
  ["painter", "Painter", "पेंटर"],
  ["plumber", "Plumber", "प्लंबर"],
  ["electrician", "Electrician", "बिजली मिस्त्री"],
  ["driver", "Driver", "ड्राइवर"],
);

export const LABOUR: Calculator[] = [
  {
    id: "daily-wage",
    category: "labour",
    nameEn: "Daily wage total",
    nameHi: "रोज़ की मज़दूरी का कुल",
    useEn: "Total wages for a crew over a number of days.",
    useHi: "कुछ दिनों की पूरी टीम की मज़दूरी।",
    keywords: ["wage", "मज़दूरी", "majduri", "hajiri", "हाज़िरी", "daily", "payment"],
    fields: [
      {
        key: "crew",
        labelEn: "Workers",
        labelHi: "मज़दूर",
        type: "rows",
        columns: [
          {
            key: "trade",
            labelEn: "Category",
            labelHi: "श्रेणी",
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
      rate("advance", "Advances already given", "पहले दिया गया एडवांस"),
    ],
    compute: (v) => {
      const list = rows(v, "crew");
      const gross = rowSum(list, "persons", "days", "rate");
      return {
        gross,
        manDays: rowSum(list, "persons", "days"),
        heads: rowSum(list, "persons"),
        advance: num(v, "advance"),
        net: gross - num(v, "advance"),
      };
    },
    outputs: [
      primaryOut("net", "Net payable", "शुद्ध देय", { format: "currency", precision: 0 }),
      out("gross", "Gross wages", "कुल मज़दूरी", { format: "currency", precision: 0, group: "main" }),
      out("manDays", "Man-days", "मज़दूर-दिन", { precision: 1 }),
      intOut("heads", "Workers", "मज़दूर", { unitEn: "nos", unitHi: "नग", group: "check" }),
      moneyOut("advance", "Advances deducted", "काटा गया एडवांस"),
    ],
    formula: ["per row = persons × days × daily rate", "net = gross − advances"],
    notesEn:
      "Match the man-days against the Hajiri records for the same dates before paying — that is the check this calculator exists to make easy.",
    notesHi:
      "भुगतान से पहले इन मज़दूर-दिनों को उन्हीं तारीख़ों की हाज़िरी से मिलाएँ — यह जाँच आसान करना ही इसका काम है।",
  },
  {
    id: "overtime",
    category: "labour",
    nameEn: "Overtime",
    nameHi: "ओवरटाइम",
    keywords: ["overtime", "ot", "ओवरटाइम", "extra hours", "double"],
    fields: [
      numField("normalHours", "Normal hours", "सामान्य घंटे", {
        default: 8,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      numField("otHours", "Overtime hours", "ओवरटाइम घंटे", {
        default: 2,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      rate("hourlyRate", "Hourly rate", "प्रति घंटा रेट", { suffixEn: "₹/hr", suffixHi: "₹/घंटा" }),
      numField("multiplier", "OT multiplier", "ओवरटाइम गुणा", { default: 2 }),
      count("persons", "Persons", "लोग", 1),
      days("days", "Days", "दिन", 1),
    ],
    compute: (v) => {
      const p = num(v, "persons") * num(v, "days");
      const normal = num(v, "normalHours") * num(v, "hourlyRate") * p;
      const ot = num(v, "otHours") * num(v, "hourlyRate") * num(v, "multiplier") * p;
      return {
        normal,
        ot,
        total: normal + ot,
        otHoursTotal: num(v, "otHours") * p,
        effectiveHourly:
          num(v, "normalHours") + num(v, "otHours") > 0
            ? (normal + ot) / ((num(v, "normalHours") + num(v, "otHours")) * p)
            : 0,
      };
    },
    outputs: [
      primaryOut("total", "Total pay", "कुल भुगतान", { format: "currency", precision: 0 }),
      out("normal", "Normal pay", "सामान्य भुगतान", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("ot", "Overtime pay", "ओवरटाइम भुगतान", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("otHoursTotal", "Total OT hours", "कुल ओवरटाइम घंटे", { precision: 1, group: "check" }),
      out("effectiveHourly", "Effective hourly rate", "असली प्रति घंटा रेट", {
        format: "currency",
        precision: 2,
        group: "check",
      }),
    ],
    formula: [
      "normal = hours × rate × persons × days",
      "OT = OT hours × rate × multiplier × persons × days",
    ],
    notesEn:
      "The Factories Act sets overtime at twice the ordinary rate — that is the default here.",
    notesHi: "फैक्ट्रीज़ एक्ट के अनुसार ओवरटाइम सामान्य दर का दुगुना होता है — यहाँ यही डिफ़ॉल्ट है।",
  },
  {
    id: "piece-rate",
    category: "labour",
    nameEn: "Piece rate work",
    nameHi: "ठेके पर काम (पीस रेट)",
    useEn: "Amount payable on measured work, and what it works out to per day.",
    useHi: "नापे हुए काम का भुगतान, और वह रोज़ का कितना पड़ा।",
    keywords: ["piece rate", "thekka", "ठेका", "per sqft", "per brick", "measured work"],
    fields: [
      select(
        "work",
        "Work type",
        "काम का प्रकार",
        opts(
          ["sqft", "Per sqft", "प्रति वर्ग फुट"],
          ["brick", "Per 1000 bricks", "प्रति 1000 ईंट"],
          ["m3", "Per m³", "प्रति घन मीटर"],
          ["kg", "Per kg", "प्रति किलो"],
          ["nos", "Per piece", "प्रति नग"],
        ),
        "sqft",
      ),
      numField("qty", "Quantity done", "हुआ काम", { default: 0 }),
      rate("rateUnit", "Rate per unit", "रेट प्रति यूनिट"),
      count("persons", "Persons on the job", "काम पर लोग", 1),
      days("days", "Days taken", "लगे दिन", 1),
    ],
    compute: (v) => {
      const qty = str(v, "work") === "brick" ? num(v, "qty") / 1000 : num(v, "qty");
      const amount = qty * num(v, "rateUnit");
      const manDays = num(v, "persons") * num(v, "days");
      return {
        amount,
        perDay: manDays > 0 ? amount / manDays : 0,
        manDays,
        perPerson: num(v, "persons") > 0 ? amount / num(v, "persons") : 0,
      };
    },
    outputs: [
      primaryOut("amount", "Amount payable", "देय राशि", { format: "currency", precision: 0 }),
      out("perDay", "Effective daily earning", "असल में रोज़ की कमाई", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("perPerson", "Per person", "प्रति व्यक्ति", { format: "currency", precision: 0 }),
      out("manDays", "Man-days spent", "लगे मज़दूर-दिन", { precision: 1, group: "check" }),
    ],
    formula: ["amount = quantity × rate per unit", "daily earning = amount ÷ (persons × days)"],
    notesEn:
      "If the effective daily earning is far below the local daily wage, the piece rate is too low and the work will slip or be abandoned.",
    notesHi:
      "अगर रोज़ की कमाई बाज़ार की दिहाड़ी से काफ़ी कम बैठे तो पीस रेट कम है — काम या तो लटकेगा या छूट जाएगा।",
  },
  {
    id: "pf-esi",
    category: "labour",
    nameEn: "PF / ESI estimate",
    nameHi: "पी.एफ. / ई.एस.आई. अनुमान",
    keywords: ["pf", "पीएफ", "esi", "ईएसआई", "provident fund", "deduction", "statutory"],
    fields: [
      rate("gross", "Gross wages", "कुल मज़दूरी"),
      toggle("pf", "PF applicable", "पी.एफ. लागू है", "yes"),
      toggle("esi", "ESI applicable", "ई.एस.आई. लागू है", "yes"),
      pct("pfRate", "Employee PF", "कर्मचारी पी.एफ.", 12),
      pct("pfEmployer", "Employer PF", "नियोक्ता पी.एफ.", 13),
      numField("esiEmp", "Employee ESI", "कर्मचारी ई.एस.आई.", {
        default: 0.75,
        suffixEn: "%",
        suffixHi: "%",
      }),
      numField("esiEmployer", "Employer ESI", "नियोक्ता ई.एस.आई.", {
        default: 3.25,
        suffixEn: "%",
        suffixHi: "%",
      }),
    ],
    compute: (v) => {
      const gross = num(v, "gross");
      const pf = flag(v, "pf");
      const esi = flag(v, "esi");
      const pfEmp = pf ? (gross * num(v, "pfRate")) / 100 : 0;
      const pfEmr = pf ? (gross * num(v, "pfEmployer")) / 100 : 0;
      const esiEmp = esi ? (gross * num(v, "esiEmp")) / 100 : 0;
      const esiEmr = esi ? (gross * num(v, "esiEmployer")) / 100 : 0;
      return {
        pfEmp,
        pfEmr,
        esiEmp,
        esiEmr,
        net: gross - pfEmp - esiEmp,
        employerCost: gross + pfEmr + esiEmr,
      };
    },
    outputs: [
      primaryOut("net", "Net payable to worker", "मज़दूर को शुद्ध देय", {
        format: "currency",
        precision: 0,
      }),
      out("employerCost", "Total cost to employer", "नियोक्ता पर कुल खर्चा", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("pfEmp", "Employee PF", "कर्मचारी पी.एफ.", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("pfEmr", "Employer PF", "नियोक्ता पी.एफ.", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("esiEmp", "Employee ESI", "कर्मचारी ई.एस.आई.", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("esiEmr", "Employer ESI", "नियोक्ता ई.एस.आई.", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
    ],
    formula: [
      "employee deductions = PF 12% + ESI 0.75%",
      "employer contribution = PF 13% + ESI 3.25%",
    ],
    notesEn:
      "Indicative only. PF/ESI rates, wage ceilings and applicability thresholds change — confirm the current ones with your accountant before deducting.",
    notesHi:
      "सिर्फ़ अनुमान। पी.एफ./ई.एस.आई. की दरें, सीमाएँ और लागू होने के नियम बदलते रहते हैं — काटने से पहले अपने अकाउंटेंट से पक्का कर लें।",
  },
  {
    id: "salary-advance",
    category: "labour",
    nameEn: "Advance & balance",
    nameHi: "एडवांस और बकाया",
    useEn: "What a monthly worker is owed after part-month work, advances and deductions.",
    useHi: "महीने के मज़दूर को आधे महीने के काम, एडवांस और कटौती के बाद कितना मिलेगा।",
    keywords: ["advance", "एडवांस", "balance", "बकाया", "salary", "tankhwah", "तनख़्वाह"],
    fields: [
      rate("salary", "Monthly salary", "महीने की तनख़्वाह"),
      count("daysWorked", "Days worked", "काम के दिन", 26),
      count("monthDays", "Days in the month", "महीने के दिन", 30),
      rate("advances", "Advances taken", "लिया गया एडवांस"),
      rate("deductions", "Other deductions", "अन्य कटौती"),
    ],
    compute: (v) => {
      const md = num(v, "monthDays") || 30;
      const perDay = num(v, "salary") / md;
      const earned = perDay * num(v, "daysWorked");
      const ded = num(v, "advances") + num(v, "deductions");
      return {
        perDay,
        earned,
        deductions: ded,
        net: earned - ded,
        absentDays: Math.max(md - num(v, "daysWorked"), 0),
      };
    },
    outputs: [
      primaryOut("net", "Net payable", "शुद्ध देय", { format: "currency", precision: 0 }),
      out("earned", "Earned", "कमाया", { format: "currency", precision: 0, group: "main" }),
      out("perDay", "Per day", "प्रति दिन", { format: "currency", precision: 2 }),
      out("deductions", "Total deductions", "कुल कटौती", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      intOut("absentDays", "Days not worked", "काम नहीं किए दिन", {
        unitEn: "days",
        unitHi: "दिन",
        group: "check",
      }),
    ],
    formula: [
      "per day = salary ÷ days in month",
      "earned = per day × days worked",
      "net = earned − advances − deductions",
    ],
    notesEn:
      "Whether a month is divided by 26 or 30 days changes the daily rate by 15% — use whichever your agreement says, consistently.",
    notesHi:
      "महीना 26 दिन का माना जाए या 30 का, इससे रोज़ का रेट 15% बदल जाता है — जो तय हुआ है वही, हमेशा एक जैसा रखें।",
  },
];
