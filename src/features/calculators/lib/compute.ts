/**
 * FORM STATE ↔ VALUES — the layer between what a person typed and what `compute` sees.
 *
 * PURE (no React). Everything here is spec'd, because this is where a unit mistake
 * would silently corrupt every calculator at once rather than just one of them.
 *
 * State is four flat string maps rather than one object per field. That is not
 * elegance, it is serialisability: a history entry has to survive a round trip through
 * localStorage and re-open a form exactly as it was, and flat maps of strings do that
 * without a migration the first time a field type changes.
 */
import { compositeToBase, isComposite, toBase } from "../units";
import type { CalcField, CalcOutput, Calculator, CalcSettings, RowValue, Values } from "../types";

export interface FormState {
  /** Raw text per field. Numbers stay STRINGS so an empty box is empty, not 0. */
  values: Record<string, string>;
  /** Chosen unit per unit-bearing field. */
  units: Record<string, string>;
  /** The inches box of a `ft + in` composite. */
  subs: Record<string, string>;
  /** Rows per `rows` field. */
  rows: Record<string, RowValue[]>;
}

export const EMPTY_STATE: FormState = { values: {}, units: {}, subs: {}, rows: {} };

/** The unit a field opens with: the user's remembered choice, else the field's default. */
export function initialUnit(
  calc: Calculator,
  field: CalcField,
  prefs: Record<string, string>,
): string {
  if (!field.unit) return "";
  const remembered = prefs[`${calc.id}.${field.key}`];
  return remembered ?? field.defaultUnit ?? "";
}

export function initialState(calc: Calculator, prefs: Record<string, string> = {}): FormState {
  const state: FormState = { values: {}, units: {}, subs: {}, rows: {} };
  for (const f of calc.fields) {
    if (f.type === "rows") {
      state.rows[f.key] = [emptyRow(f)];
      continue;
    }
    state.values[f.key] = f.default === undefined ? "" : String(f.default);
    if (f.unit) state.units[f.key] = initialUnit(calc, f, prefs);
    state.subs[f.key] = "";
  }
  return state;
}

export function emptyRow(field: CalcField): RowValue {
  const row: RowValue = {};
  for (const c of field.columns ?? []) row[c.key] = c.default ?? (c.type === "number" ? 0 : "");
  return row;
}

/**
 * Form state → the `Values` a calculator's `compute` receives.
 *
 * Unit-bearing numbers come out in their group's BASE unit. Everything else passes
 * through: selects and toggles as strings, plain numbers as numbers, rows as rows.
 */
export function toValues(calc: Calculator, state: FormState, settings: CalcSettings): Values {
  const v: Values = {};
  for (const f of calc.fields) {
    if (f.type === "rows") {
      v[f.key] = state.rows[f.key] ?? [];
      continue;
    }
    const raw = state.values[f.key] ?? "";
    if (f.type === "select" || f.type === "toggle") {
      v[f.key] = raw;
      continue;
    }
    const n = parseNumber(raw);
    if (!f.unit) {
      v[f.key] = n;
      continue;
    }
    const unit = state.units[f.key] || f.defaultUnit || "";
    v[f.key] = isComposite(unit)
      ? compositeToBase(n, parseNumber(state.subs[f.key] ?? ""))
      : toBase(f.unit, unit, n, settings);
  }
  return v;
}

/** `"12.5"` → 12.5 · `""` / junk → 0. Commas are stripped — people paste them. */
export function parseNumber(raw: string): number {
  if (!raw) return 0;
  const n = Number(String(raw).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

/** Only the fields whose `showIf` passes for the current values. */
export function visibleFields(calc: Calculator, values: Values): CalcField[] {
  return calc.fields.filter((f) => !f.showIf || f.showIf(values));
}

/** Only the outputs whose `showIf` passes. A row that means nothing here is not rendered as 0. */
export function visibleOutputs(
  calc: Calculator,
  values: Values,
  out: Record<string, number>,
): CalcOutput[] {
  return calc.outputs.filter((o) => {
    if (o.showIf && !o.showIf(values, out)) return false;
    const n = out[o.key];
    return n !== undefined && Number.isFinite(n);
  });
}

export interface CalcResult {
  values: Values;
  outputs: Record<string, number>;
  fields: CalcField[];
  rows: CalcOutput[];
  primary: CalcOutput | null;
  warning: { en: string; hi: string } | null;
  /** True when nothing has been typed yet — the screen shows the form, not a result of 0. */
  empty: boolean;
}

/**
 * Run a calculator over its form state.
 *
 * A thrown `compute` is caught and reported as an empty result rather than taking the
 * page down: these run on EVERY keystroke, and a half-typed input must never be able
 * to blank the screen.
 */
export function runCalculator(
  calc: Calculator,
  state: FormState,
  settings: CalcSettings,
): CalcResult {
  const values = toValues(calc, state, settings);
  const fields = visibleFields(calc, values);
  let outputs: Record<string, number> = {};
  try {
    outputs = calc.compute(values, settings);
  } catch {
    outputs = {};
  }
  for (const k of Object.keys(outputs)) if (!Number.isFinite(outputs[k])) outputs[k] = 0;
  const rowsOut = visibleOutputs(calc, values, outputs);
  return {
    values,
    outputs,
    fields,
    rows: rowsOut,
    primary: rowsOut.find((o) => o.emphasis === "primary") ?? rowsOut[0] ?? null,
    warning: calc.warn?.(values) ?? null,
    empty: isEmpty(calc, state),
  };
}

/**
 * Has the user actually entered anything?
 *
 * Measured against the DEFAULTS, not against zero. Half these calculators ship with a
 * sensible wastage or a standard tank size pre-filled, and treating those as input
 * would mean the screen opens showing a "result" nobody asked for.
 */
function isEmpty(calc: Calculator, state: FormState): boolean {
  for (const f of calc.fields) {
    if (f.type === "rows") {
      const list = state.rows[f.key] ?? [];
      const defaults = emptyRow(f);
      if (list.some((r) => Object.keys(r).some((k) => r[k] !== defaults[k]))) return false;
      continue;
    }
    if (f.type === "select" || f.type === "toggle") continue;
    const typed = parseNumber(state.values[f.key] ?? "");
    const dflt = f.default === undefined ? 0 : parseNumber(String(f.default));
    if (typed !== dflt) return false;
  }
  return true;
}

/** Re-open a saved history entry: its stored state IS a FormState. */
export function stateFromSaved(
  saved: Partial<FormState> | undefined,
  calc: Calculator,
  prefs: Record<string, string> = {},
): FormState {
  const base = initialState(calc, prefs);
  if (!saved) return base;
  return {
    values: { ...base.values, ...(saved.values ?? {}) },
    units: { ...base.units, ...(saved.units ?? {}) },
    subs: { ...base.subs, ...(saved.subs ?? {}) },
    rows: { ...base.rows, ...(saved.rows ?? {}) },
  };
}
