/**
 * SEARCH — a local keyword index, not a model.
 *
 * The page is called "AI Calculators", and the intelligence it needs is not a language
 * model: it is knowing that "sariya", "सरिया", "tmt", "rod" and "loha" are all the
 * steel-weight calculator. That vocabulary lives in each entry's `keywords`, and this
 * file ranks against it. Fully offline, no API key, no cost per search, no latency.
 *
 * PURE — spec'd in search.spec.ts.
 */
import { CATEGORY_LABELS } from "../constants";
import type { Calculator } from "../types";

/** Higher is better. 0 = no match. */
export function scoreCalculator(calc: Calculator, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const terms = q.split(/\s+/).filter(Boolean);
  let total = 0;
  for (const term of terms) {
    const s = scoreTerm(calc, term);
    // EVERY term must hit something: "steel cost" should not match every steel row.
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

function scoreTerm(calc: Calculator, term: string): number {
  const en = calc.nameEn.toLowerCase();
  const hi = calc.nameHi;
  if (en === term || calc.id === term) return 100;
  if (en.startsWith(term) || hi.startsWith(term)) return 60;
  if (en.includes(term) || hi.includes(term)) return 40;
  if (calc.id.includes(term)) return 35;
  for (const k of calc.keywords ?? []) {
    const kw = k.toLowerCase();
    if (kw === term) return 50;
    if (kw.startsWith(term)) return 30;
    if (kw.includes(term)) return 20;
  }
  const cat = CATEGORY_LABELS[calc.category];
  if (cat.en.toLowerCase().includes(term) || cat.hi.includes(term)) return 10;
  if ((calc.useEn ?? "").toLowerCase().includes(term) || (calc.useHi ?? "").includes(term))
    return 8;
  return 0;
}

/** Ranked matches, best first. Ties keep registry order, which is deliberate (see roles.ts). */
export function searchCalculators(list: Calculator[], query: string): Calculator[] {
  if (!query.trim()) return list;
  return list
    .map((calc, index) => ({ calc, index, score: scoreCalculator(calc, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.calc);
}
