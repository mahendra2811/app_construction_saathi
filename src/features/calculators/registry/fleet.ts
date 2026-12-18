/**
 * J. FLEET, FUEL & MACHINERY.
 *
 * These are the calculators a DRIVER gets (with the converters), and the ones whose
 * inputs the Fuel module already holds — litres issued, meter readings, diesel rate.
 * Everything here is deliberately answerable from one fuel slip.
 */
import { CONST, MATERIAL_OPTIONS, ceilQty, densityOf } from "../constants";
import { flag, num, str, type Calculator, type CalcSettings } from "../types";
import {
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

const VEHICLES = opts(
  ["trolley", "Tractor trolley", "ट्रैक्टर ट्रॉली"],
  ["tipper_6", "6-wheeler tipper", "6-चक्का टिप्पर"],
  ["tipper_10", "10-wheeler tipper", "10-चक्का टिप्पर"],
  ["custom", "Custom capacity", "अपनी क्षमता"],
);

function vehicleCft(kind: string, s: CalcSettings, custom: number): number {
  return kind === "trolley"
    ? s.trolleyCft
    : kind === "tipper_6"
      ? s.tipper6Cft
      : kind === "tipper_10"
        ? s.tipper10Cft
        : custom;
}

export const FLEET: Calculator[] = [
  {
    id: "mileage",
    category: "fleet",
    nameEn: "Vehicle mileage",
    nameHi: "गाड़ी का माइलेज",
    useEn: "km per litre (or litres per hour), and what a kilometre costs.",
    useHi: "एक लीटर में कितने किलोमीटर (या घंटे में कितने लीटर), और एक किलोमीटर का खर्चा।",
    keywords: ["mileage", "माइलेज", "average", "kmpl", "diesel", "डीज़ल", "fuel", "per km"],
    fields: [
      select(
        "mode",
        "Measured in",
        "किसमें नापा",
        opts(["km", "Kilometres", "किलोमीटर"], ["hours", "Hours run", "चले घंटे"]),
        "km",
      ),
      numField("distance", "Distance", "दूरी", {
        suffixEn: "km",
        suffixHi: "किमी",
        showIf: (v) => str(v, "mode") === "km",
      }),
      numField("hours", "Hours run", "चले घंटे", {
        suffixEn: "hours",
        suffixHi: "घंटे",
        showIf: (v) => str(v, "mode") === "hours",
      }),
      numField("litres", "Fuel used", "फ्यूल लगा", { suffixEn: "litre", suffixHi: "लीटर" }),
      rate("fuelRate", "Diesel rate", "डीज़ल का रेट", { suffixEn: "₹/L", suffixHi: "₹/लीटर" }),
    ],
    compute: (v) => {
      const litres = num(v, "litres");
      const km = num(v, "distance");
      const hours = num(v, "hours");
      const isKm = str(v, "mode") === "km";
      return {
        kmpl: isKm && litres > 0 ? km / litres : 0,
        lph: !isKm && hours > 0 ? litres / hours : 0,
        costPerKm: isKm && km > 0 ? (litres * num(v, "fuelRate")) / km : 0,
        costPerHour: !isKm && hours > 0 ? (litres * num(v, "fuelRate")) / hours : 0,
        fuelCost: litres * num(v, "fuelRate"),
      };
    },
    outputs: [
      primaryOut("kmpl", "Mileage", "माइलेज", {
        unitEn: "km/L",
        unitHi: "किमी/लीटर",
        precision: 2,
        showIf: (v) => str(v, "mode") === "km",
      }),
      primaryOut("lph", "Consumption", "खपत", {
        unitEn: "L/hr",
        unitHi: "लीटर/घंटा",
        precision: 2,
        showIf: (v) => str(v, "mode") === "hours",
      }),
      moneyOut("costPerKm", "Cost per km", "प्रति किमी खर्चा"),
      moneyOut("costPerHour", "Cost per hour", "प्रति घंटा खर्चा"),
      moneyOut("fuelCost", "Fuel cost", "फ्यूल का खर्चा"),
    ],
    formula: [
      "km/L = distance ÷ litres",
      "L/hr = litres ÷ hours",
      "cost per km = litres × rate ÷ distance",
    ],
    notesEn:
      "Take the litres and the meter readings from the Fuel module — a mileage computed off a remembered number is a guess.",
    notesHi: "लीटर और मीटर रीडिंग फ्यूल मॉड्यूल से लें — याददाश्त से निकाला माइलेज सिर्फ़ अंदाज़ा है।",
  },
  {
    id: "fuel-cost-trip",
    category: "fleet",
    nameEn: "Fuel cost per trip",
    nameHi: "एक फेरे का फ्यूल खर्चा",
    keywords: ["trip", "फेरा", "fuel cost", "diesel", "transport cost"],
    fields: [
      numField("distance", "One-way distance", "एक तरफ़ की दूरी", {
        suffixEn: "km",
        suffixHi: "किमी",
      }),
      toggle("return", "Return trip", "वापसी भी", "yes"),
      numField("mileage", "Mileage", "माइलेज", {
        default: 4,
        suffixEn: "km/L",
        suffixHi: "किमी/लीटर",
      }),
      rate("fuelRate", "Diesel rate", "डीज़ल का रेट", { suffixEn: "₹/L", suffixHi: "₹/लीटर" }),
      numField("load", "Load carried", "कितना भार", { suffixEn: "tonne", suffixHi: "टन" }),
    ],
    compute: (v) => {
      const dist = num(v, "distance") * (flag(v, "return") ? 2 : 1);
      const mpl = num(v, "mileage");
      const litres = mpl > 0 ? dist / mpl : 0;
      const cost = litres * num(v, "fuelRate");
      const load = num(v, "load");
      return {
        totalKm: dist,
        litres,
        cost,
        perTonne: load > 0 ? cost / load : 0,
        perKm: dist > 0 ? cost / dist : 0,
      };
    },
    outputs: [
      primaryOut("cost", "Fuel cost", "फ्यूल का खर्चा", { format: "currency", precision: 0 }),
      out("litres", "Fuel needed", "फ्यूल चाहिए", {
        unitEn: "litre",
        unitHi: "लीटर",
        precision: 2,
        group: "main",
      }),
      out("totalKm", "Total distance", "कुल दूरी", {
        unitEn: "km",
        unitHi: "किमी",
        precision: 1,
        group: "check",
      }),
      moneyOut("perTonne", "Cost per tonne carried", "प्रति टन खर्चा"),
      moneyOut("perKm", "Cost per km", "प्रति किमी खर्चा"),
    ],
    formula: [
      "distance = one-way × 2 if returning",
      "litres = distance ÷ mileage",
      "cost = litres × rate",
    ],
    notesEn:
      "A loaded truck returning empty still burns fuel — keep the return leg ticked unless it carries a back-load.",
    notesHi: "भरी गाड़ी खाली लौटे तब भी डीज़ल लगता है — वापसी हटाएँ तभी जब लौटते में भी माल हो।",
  },
  {
    id: "machine-hour-rate",
    category: "fleet",
    nameEn: "Machine hour rate",
    nameHi: "मशीन का घंटा रेट",
    useEn: "What one hour of your JCB, mixer or tractor actually costs you.",
    useHi: "आपकी JCB, मिक्सर या ट्रैक्टर का एक घंटा असल में कितने का पड़ता है।",
    keywords: [
      "machine hour rate",
      "jcb",
      "जेसीबी",
      "mixer",
      "excavator",
      "hourly cost",
      "ownership",
    ],
    fields: [
      rate("cost", "Machine cost", "मशीन की कीमत"),
      rate("salvage", "Salvage value", "बची हुई कीमत"),
      numField("life", "Life", "उम्र", { default: 10000, suffixEn: "hours", suffixHi: "घंटे" }),
      numField("hoursYear", "Hours per year", "सालाना घंटे", {
        default: 1500,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      numField("lph", "Fuel use", "फ्यूल की खपत", {
        default: 5,
        suffixEn: "L/hr",
        suffixHi: "लीटर/घंटा",
      }),
      rate("fuelRate", "Diesel rate", "डीज़ल का रेट", { suffixEn: "₹/L", suffixHi: "₹/लीटर" }),
      rate("operator", "Operator wage per day", "ऑपरेटर की रोज़ की मज़दूरी"),
      numField("shiftHours", "Hours per shift", "एक शिफ्ट के घंटे", {
        default: 8,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      pct("repair", "Repairs (% of cost per year)", "मरम्मत (सालाना कीमत का %)", 8),
      rate("insurance", "Insurance per year", "सालाना बीमा"),
    ],
    compute: (v) => {
      const life = num(v, "life") || 1;
      const hoursYear = num(v, "hoursYear") || 1;
      const depreciation = (num(v, "cost") - num(v, "salvage")) / life;
      const insurance = num(v, "insurance") / hoursYear;
      const ownership = depreciation + insurance;
      const fuel = num(v, "lph") * num(v, "fuelRate");
      const repair = (num(v, "cost") * num(v, "repair")) / 100 / hoursYear;
      const shift = num(v, "shiftHours") || 8;
      const operator = num(v, "operator") / shift;
      const operating = fuel + repair + operator;
      return {
        ownership,
        operating,
        hourRate: ownership + operating,
        depreciation,
        fuel,
        repair,
        operator,
        dayRate: (ownership + operating) * shift,
      };
    },
    outputs: [
      primaryOut("hourRate", "Total hour rate", "कुल घंटा रेट", { format: "currency", precision: 0 }),
      out("dayRate", "Per shift", "प्रति शिफ्ट", { format: "currency", precision: 0, group: "main" }),
      out("ownership", "Ownership cost/hr", "मालिकाना खर्चा/घंटा", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("operating", "Operating cost/hr", "चलाने का खर्चा/घंटा", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("depreciation", "Depreciation/hr", "घिसाई/घंटा", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("fuel", "Fuel/hr", "फ्यूल/घंटा", { format: "currency", precision: 0, group: "cost" }),
      out("repair", "Repairs/hr", "मरम्मत/घंटा", { format: "currency", precision: 0, group: "cost" }),
      out("operator", "Operator/hr", "ऑपरेटर/घंटा", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
    ],
    formula: [
      "depreciation = (cost − salvage) ÷ life hours",
      "ownership = depreciation + insurance ÷ hours per year",
      "operating = fuel + repairs + operator",
    ],
    notesEn:
      "If your hour rate is above the local hire rate, hiring is cheaper — the hire-vs-own calculator does that comparison properly.",
    notesHi:
      "अगर आपका घंटा रेट बाज़ार के किराए से ज़्यादा है तो किराया सस्ता है — तुलना के लिए किराया बनाम खरीद कैलकुलेटर देखें।",
  },
  {
    id: "hire-vs-own",
    category: "fleet",
    nameEn: "Hire vs buy",
    nameHi: "किराया बनाम खरीद",
    keywords: ["hire", "किराया", "rent", "buy", "own", "break even", "lease"],
    fields: [
      rate("hireRate", "Hire rate per hour", "किराया प्रति घंटा"),
      numField("hoursMonth", "Usage per month", "महीने का उपयोग", {
        default: 100,
        suffixEn: "hours",
        suffixHi: "घंटे",
      }),
      rate("purchase", "Purchase cost", "खरीद की कीमत"),
      rate("runningHour", "Running cost per hour", "चलाने का खर्चा प्रति घंटा"),
      numField("months", "Period", "अवधि", { default: 24, suffixEn: "months", suffixHi: "महीने" }),
      rate("resale", "Resale value at the end", "अंत में बिक्री की कीमत"),
    ],
    compute: (v) => {
      const hours = num(v, "hoursMonth") * num(v, "months");
      const hire = hours * num(v, "hireRate");
      const own = num(v, "purchase") - num(v, "resale") + hours * num(v, "runningHour");
      const perHourOwn = hours > 0 ? own / hours : 0;
      const gap = num(v, "hireRate") - num(v, "runningHour");
      return {
        hireTotal: hire,
        ownTotal: own,
        difference: Math.abs(hire - own),
        ownIsCheaper: own < hire ? 1 : 0,
        breakEvenHours: gap > 0 ? (num(v, "purchase") - num(v, "resale")) / gap : 0,
        perHourOwn,
      };
    },
    outputs: [
      primaryOut("difference", "Difference over the period", "अवधि में अंतर", {
        format: "currency",
        precision: 0,
      }),
      intOut("ownIsCheaper", "Buying is cheaper (1 = yes)", "खरीदना सस्ता है (1 = हाँ)", {
        group: "main",
      }),
      out("breakEvenHours", "Break-even hours", "बराबरी के घंटे", {
        unitEn: "hours",
        unitHi: "घंटे",
        precision: 0,
        group: "main",
      }),
      moneyOut("hireTotal", "Hire total", "किराए का कुल"),
      moneyOut("ownTotal", "Ownership total", "खरीद का कुल"),
      moneyOut("perHourOwn", "Your cost per hour if you buy", "खरीदने पर आपका प्रति घंटा"),
    ],
    formula: [
      "hire = usage hours × hire rate",
      "own = purchase − resale + usage hours × running cost",
      "break-even hours = (purchase − resale) ÷ (hire rate − running cost)",
    ],
    notesEn:
      "Interest on the money tied up in the purchase is NOT counted — add it through the loan calculator if you are borrowing.",
    notesHi: "खरीद में फँसे पैसे का ब्याज इसमें नहीं गिना — कर्ज़ लेकर खरीद रहे हों तो कर्ज़ कैलकुलेटर से जोड़ लें।",
  },
  {
    id: "vehicle-running-cost",
    category: "fleet",
    nameEn: "Running cost per km",
    nameHi: "प्रति किमी चलाने का खर्चा",
    keywords: ["running cost", "per km", "maintenance", "insurance", "emi", "driver salary"],
    fields: [
      numField("kmMonth", "Km per month", "महीने के किलोमीटर", {
        default: 3000,
        suffixEn: "km",
        suffixHi: "किमी",
      }),
      numField("mileage", "Mileage", "माइलेज", {
        default: 5,
        suffixEn: "km/L",
        suffixHi: "किमी/लीटर",
      }),
      rate("fuelRate", "Diesel rate", "डीज़ल का रेट", { suffixEn: "₹/L", suffixHi: "₹/लीटर" }),
      rate("maintenance", "Maintenance per month", "महीने की मरम्मत"),
      rate("insurance", "Insurance per year", "सालाना बीमा"),
      rate("driver", "Driver salary per month", "ड्राइवर की महीने की तनख़्वाह"),
      rate("emi", "EMI per month", "महीने की किस्त"),
    ],
    compute: (v) => {
      const km = num(v, "kmMonth");
      const mpl = num(v, "mileage") || 1;
      const fuel = (km / mpl) * num(v, "fuelRate");
      const fixed =
        num(v, "maintenance") + num(v, "insurance") / 12 + num(v, "driver") + num(v, "emi");
      const total = fuel + fixed;
      return {
        monthly: total,
        perKm: km > 0 ? total / km : 0,
        fuel,
        fixed,
        fuelPerKm: km > 0 ? fuel / km : 0,
      };
    },
    outputs: [
      primaryOut("perKm", "Cost per km", "प्रति किमी खर्चा", { format: "currency", precision: 2 }),
      out("monthly", "Cost per month", "महीने का खर्चा", {
        format: "currency",
        precision: 0,
        group: "main",
      }),
      out("fuel", "Fuel per month", "महीने का फ्यूल", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("fixed", "Fixed costs per month", "महीने का तय खर्चा", {
        format: "currency",
        precision: 0,
        group: "cost",
      }),
      out("fuelPerKm", "Fuel per km", "प्रति किमी फ्यूल", {
        format: "currency",
        precision: 2,
        group: "check",
      }),
    ],
    formula: [
      "fuel = km ÷ mileage × rate",
      "monthly = fuel + maintenance + insurance/12 + driver + EMI",
      "per km = monthly ÷ km",
    ],
    notesEn:
      "The fixed half is why an idle vehicle is expensive: at half the running, the per-km cost nearly doubles.",
    notesHi:
      "तय खर्चा ही वजह है कि खड़ी गाड़ी महँगी पड़ती है: आधा चले तो प्रति किमी खर्चा लगभग दुगुना हो जाता है।",
  },
  {
    id: "load-capacity",
    category: "fleet",
    nameEn: "Load / trip capacity",
    nameHi: "भार / फेरे की क्षमता",
    useEn: "Trips for a material, with a weight-overload check.",
    useHi: "किसी सामान के कितने फेरे, और वज़न से ओवरलोड की जाँच।",
    keywords: ["load", "भार", "capacity", "overload", "trips", "tonne", "volume"],
    fields: [
      select("material", "Material", "सामान", MATERIAL_OPTIONS, "sand_dry"),
      select(
        "by",
        "You know the",
        "आपके पास है",
        opts(["volume", "Volume", "घनफल"], ["weight", "Weight", "वज़न"]),
        "volume",
      ),
      volField("volume", "Volume to move", "ढोने का घनफल", {
        defaultUnit: "brass",
        showIf: (v) => str(v, "by") === "volume",
      }),
      numField("tonnes", "Weight to move", "ढोने का वज़न", {
        suffixEn: "tonne",
        suffixHi: "टन",
        showIf: (v) => str(v, "by") === "weight",
      }),
      select("vehicle", "Vehicle", "गाड़ी", VEHICLES, "tipper_10"),
      numField("customCft", "Capacity", "क्षमता", {
        default: 100,
        suffixEn: "cft",
        suffixHi: "घन फुट",
        showIf: (v) => str(v, "vehicle") === "custom",
      }),
      numField("rated", "Rated load", "भार क्षमता", {
        default: 16,
        suffixEn: "tonne",
        suffixHi: "टन",
      }),
      rate("ratePerTrip", "Rate per trip", "रेट प्रति फेरा"),
    ],
    compute: (v, s) => {
      const density = densityOf(str(v, "material"));
      const m3 = str(v, "by") === "weight" ? (num(v, "tonnes") * 1000) / density : num(v, "volume");
      const capM3 = vehicleCft(str(v, "vehicle"), s, num(v, "customCft")) * CONST.CFT_M3;
      const loadTonne = (capM3 * density) / 1000;
      const rated = num(v, "rated");
      // If the full-volume load exceeds the rated weight, the vehicle fills by WEIGHT first.
      const safeM3 = rated > 0 && loadTonne > rated ? (rated * 1000) / density : capM3;
      const trips = safeM3 > 0 ? ceilQty(m3 / safeM3) : 0;
      return {
        trips,
        totalM3: m3,
        totalTonne: (m3 * density) / 1000,
        loadTonne,
        safeLoadM3: safeM3,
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
      out("safeLoadM3", "Safe load per trip", "एक फेरे का सुरक्षित भार", {
        unitEn: "m³",
        unitHi: "घन मीटर",
        precision: 2,
        group: "main",
      }),
      out("loadTonne", "Weight if filled by volume", "घनफल भरने पर वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 2,
        group: "check",
      }),
      out("totalTonne", "Total weight to move", "कुल वज़न", {
        unitEn: "tonne",
        unitHi: "टन",
        precision: 2,
        group: "check",
      }),
      intOut(
        "overloaded",
        "Volume load exceeds rated weight (1 = yes)",
        "घनफल भरने पर ओवरलोड (1 = हाँ)",
        { group: "check" },
      ),
      moneyOut("cost", "Transport cost", "ढुलाई का खर्चा"),
    ],
    formula: [
      "weight per full load = capacity × material density",
      "if that exceeds the rated load, safe load = rated ÷ density",
    ],
    notesEn:
      "Sand at 1600 kg/m³ hits a 16-tonne limit at 10 m³ — well before a 600 cft (17 m³) tipper is full. The trips above already respect that.",
    notesHi:
      "1600 किग्रा/घन मीटर वाली रेत 10 घन मीटर पर ही 16 टन की सीमा छू लेती है — 600 घन फुट (17 घन मी) टिप्पर भरने से पहले। ऊपर के फेरे यह मानकर हैं।",
  },
];
