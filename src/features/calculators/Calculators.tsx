import { useEffect, useMemo, useState } from "react";
import { Share, View } from "react-native";
import { Button, Copy, Field, Screen } from "@/src/ui/primitives";
import { EmptyState, FilterChips, Metric, Panel, RecordRow } from "@/src/ui/techBuilderViews";
import { Choices, option, type Choice } from "@/src/ui/workflowFields";
import type { Category } from "@/src/ui/techBuilderTheme";
import { ALL_CALCULATORS } from "./registry";
import { ROLE_CATEGORIES, visibleCalculators } from "./roles";
import { CATEGORY_LABELS } from "./constants";
import type { CalcCategory, CalcField, CalcRole, CalcSettings, Calculator } from "./types";
import { initialState, runCalculator, type CalcResult, type FormState } from "./lib/compute";
import { UNIT_GROUPS, BIGHA_PRESETS, isComposite } from "./units";
import { searchCalculators } from "./lib/search";
import {
  emptyCalculatorStore,
  readCalculatorStore,
  writeCalculatorStore,
  type CalculatorStore,
} from "./store";
import { InlineBanner } from "../ads/InlineBanner";

type Tab = "all" | "recent" | "favourites" | "history" | "settings";
const currency = (value: number, precision = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: precision,
    minimumFractionDigits: precision,
  }).format(value);
const number = (value: number, precision = 2) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: precision,
    minimumFractionDigits: precision,
  }).format(value);
const categoryMap: Record<CalcCategory, Category> = {
  concrete: "progress",
  steel: "fleet",
  masonry: "materials",
  finishes: "materials",
  earthwork: "sites",
  roads: "sites",
  water: "money",
  roof: "progress",
  cost: "money",
  fleet: "fuel",
  labour: "people",
  convert: "khata",
  mep: "complaints",
};
const baseCategory = (category: CalcCategory): Category => categoryMap[category];

export function Calculators({
  role,
  account,
  onBack,
}: {
  role: CalcRole;
  account: string;
  onBack: () => void;
}) {
  const allowed = useMemo(() => visibleCalculators(role), [role]);
  const [tab, setTab] = useState<Tab>("all");
  const [category, setCategory] = useState<CalcCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [calculator, setCalculator] = useState<Calculator>();
  const [state, setState] = useState<FormState>();
  const [store, setStore] = useState<CalculatorStore>(emptyCalculatorStore);
  const [hydrated, setHydrated] = useState(false);
  const { settings, favourites, recent, history, unitPrefs } = store;
  useEffect(() => {
    let active = true;
    void readCalculatorStore(account)
      .then((value) => {
        if (active) {
          setStore(value);
          setHydrated(true);
        }
      })
      .catch(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, [account]);
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      void writeCalculatorStore(account, store).catch(() => undefined);
    }, 400);
    return () => clearTimeout(timer);
  }, [account, hydrated, store]);

  const visible = useMemo(() => {
    let list = allowed;
    if (tab === "recent")
      list = recent
        .map((id) => allowed.find((item) => item.id === id))
        .filter((item): item is Calculator => Boolean(item));
    if (tab === "favourites") list = allowed.filter((item) => favourites.includes(item.id));
    if (category !== "all") list = list.filter((item) => item.category === category);
    return searchCalculators(list, search);
  }, [allowed, category, favourites, recent, search, tab]);

  function open(calc: Calculator, saved?: FormState) {
    setCalculator(calc);
    setState(saved ?? initialState(calc, unitPrefs));
    setTab("all");
    setStore((current) => ({
      ...current,
      recent: [calc.id, ...current.recent.filter((id) => id !== calc.id)].slice(0, 20),
    }));
  }
  function back() {
    if (calculator) {
      setCalculator(undefined);
      setState(undefined);
      return;
    }
    if (tab !== "all") {
      setTab("all");
      return;
    }
    onBack();
  }
  function patchField(field: CalcField, value: string) {
    setState((old) => {
      if (!old) return old;
      if (field.type === "select" || field.type === "toggle")
        return { ...old, values: { ...old.values, [field.key]: value } };
      return { ...old, values: { ...old.values, [field.key]: value } };
    });
  }
  function patchRow(field: CalcField, index: number, key: string, value: string) {
    setState((old) => {
      if (!old) return old;
      const rows = [...(old.rows[field.key] ?? [])];
      rows[index] = {
        ...rows[index],
        [key]:
          field.columns?.find((column) => column.key === key)?.type === "number"
            ? value === ""
              ? 0
              : Number(value)
            : value,
      };
      return { ...old, rows: { ...old.rows, [field.key]: rows } };
    });
  }
  function updateSetting(key: keyof CalcSettings, raw: string) {
    const value = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(value) && value > 0)
      setStore((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  }

  const title =
    calculator?.nameEn ??
    (tab === "settings"
      ? "Calculator settings"
      : tab === "history"
        ? "Calculation history"
        : "Calculators");
  if (calculator && state) {
    const result: CalcResult = runCalculator(calculator, state, settings);
    const fieldErrors = new Map<string, string>();
    for (const field of result.fields) {
      if (field.type !== "number") continue;
      const raw = state.values[field.key] ?? "";
      if (!raw.trim()) continue;
      const value = Number(raw.replace(/,/g, ""));
      if (!Number.isFinite(value)) fieldErrors.set(field.key, "Enter a valid number.");
      else if (field.min !== undefined && value < field.min)
        fieldErrors.set(field.key, `Enter at least ${field.min}.`);
      else if (field.max !== undefined && value > field.max)
        fieldErrors.set(field.key, `Enter no more than ${field.max}.`);
    }
    const favourited = favourites.includes(calculator.id);
    const save = () => {
      const out = result.primary;
      if (!out) return;
      const raw = result.outputs[out.key] ?? 0;
      const label = `${calculator.nameEn} · ${out.format === "currency" ? currency(raw, out.precision) : number(raw, out.precision)} ${out.unitEn ?? ""}`;
      setStore((current) => ({
        ...current,
        history: [
          {
            id: `${Date.now()}`,
            calcId: calculator.id,
            label,
            state: JSON.parse(JSON.stringify(state)) as FormState,
            result: label,
          },
          ...current.history,
        ].slice(0, 50),
      }));
    };
    const share = () => {
      const lines = [
        calculator.nameEn,
        ...result.rows.map(
          (row) =>
            `${row.labelEn}: ${row.format === "currency" ? currency(result.outputs[row.key] ?? 0, row.precision) : number(result.outputs[row.key] ?? 0, row.precision)} ${row.unitEn ?? ""}`,
        ),
      ];
      void Share.share({ message: lines.join("\n") });
    };
    return (
      <Screen title={title} parent="Calculators" onBack={back}>
        <Copy>{calculator.useEn ?? "Enter measurements to calculate."}</Copy>
        <FilterChips
          label="Calculator"
          choices={[
            option(favourited ? "remove" : "add", favourited ? "★ Saved" : "☆ Save calculator"),
          ]}
          value={undefined}
          onChange={() =>
            setStore((current) => ({
              ...current,
              favourites: favourited
                ? current.favourites.filter((id) => id !== calculator.id)
                : [calculator.id, ...current.favourites],
            }))
          }
        />
        {fieldErrors.size ? (
          <Copy error>Check the highlighted values to calculate a result.</Copy>
        ) : null}
        {!fieldErrors.size && result.primary && !result.empty ? (
          <Metric
            label={result.primary.labelEn}
            value={`${result.primary.format === "currency" ? currency(result.outputs[result.primary.key] ?? 0, result.primary.precision) : number(result.outputs[result.primary.key] ?? 0, result.primary.precision)} ${result.primary.unitEn ?? ""}`}
            category={baseCategory(calculator.category)}
          />
        ) : (
          <Panel title="Result" category={baseCategory(calculator.category)}>
            <Copy>Enter values to see the result.</Copy>
          </Panel>
        )}
        <Panel title="Measurements" category={baseCategory(calculator.category)}>
          {result.fields.map((field) =>
            field.type === "rows" ? (
              <Panel
                key={field.key}
                title={field.labelEn}
                category={baseCategory(calculator.category)}
              >
                <Copy>Add up to 100 rows.</Copy>
                {(state.rows[field.key] ?? []).map((row, index) => (
                  <Panel key={`${field.key}-${index}`} title={`Row ${index + 1}`}>
                    {(field.columns ?? []).map((column) =>
                      column.type === "select" ? (
                        <Choices
                          key={column.key}
                          title={column.labelEn}
                          items={(column.options ?? []).map((item) =>
                            option(item.value, item.labelEn),
                          )}
                          value={String(row[column.key] ?? "")}
                          onChange={(value) => patchRow(field, index, column.key, value)}
                        />
                      ) : (
                        <Field
                          key={column.key}
                          label={column.labelEn}
                          keyboardType={column.type === "number" ? "decimal-pad" : "default"}
                          value={String(row[column.key] ?? "")}
                          onChangeText={(value) => patchRow(field, index, column.key, value)}
                        />
                      ),
                    )}
                    {index > 0 ? (
                      <Button
                        title="Remove row"
                        variant="text"
                        onPress={() =>
                          setState((old) =>
                            old
                              ? {
                                  ...old,
                                  rows: {
                                    ...old.rows,
                                    [field.key]: (old.rows[field.key] ?? []).filter(
                                      (_, i) => i !== index,
                                    ),
                                  },
                                }
                              : old,
                          )
                        }
                      />
                    ) : null}
                  </Panel>
                ))}
                <Button
                  title="Add row"
                  variant="secondary"
                  disabled={(state.rows[field.key] ?? []).length >= 100}
                  onPress={() =>
                    setState((old) =>
                      old
                        ? {
                            ...old,
                            rows: {
                              ...old.rows,
                              [field.key]: [
                                ...(old.rows[field.key] ?? []),
                                Object.fromEntries(
                                  (field.columns ?? []).map((column) => [
                                    column.key,
                                    column.default ?? (column.type === "number" ? 0 : ""),
                                  ]),
                                ),
                              ],
                            },
                          }
                        : old,
                    )
                  }
                />
              </Panel>
            ) : (
              <View key={field.key}>
                {field.type === "select" || field.type === "toggle" ? (
                  <Choices
                    title={field.labelEn}
                    items={(
                      field.options ??
                      (field.type === "toggle"
                        ? [
                            { value: "yes", labelEn: "Yes" },
                            { value: "no", labelEn: "No" },
                          ]
                        : [])
                    ).map((item) => option(item.value, item.labelEn))}
                    value={state.values[field.key] ?? ""}
                    onChange={(value) => patchField(field, value)}
                  />
                ) : (
                  <>
                    <Field
                      label={field.labelEn + (field.suffixEn ? ` (${field.suffixEn})` : "")}
                      keyboardType="decimal-pad"
                      value={state.values[field.key] ?? ""}
                      onChangeText={(value) => patchField(field, value)}
                      placeholder={
                        field.default === undefined ? "Enter value" : String(field.default)
                      }
                      error={fieldErrors.get(field.key)}
                    />
                    {field.unit ? (
                      <Choices
                        title={`${field.labelEn} unit`}
                        items={UNIT_GROUPS[field.unit].units.map((unit) =>
                          option(unit.key, unit.labelEn),
                        )}
                        value={
                          state.units[field.key] ??
                          field.defaultUnit ??
                          unitPrefs[`${calculator.id}.${field.key}`]
                        }
                        onChange={(value) => {
                          setState((old) =>
                            old ? { ...old, units: { ...old.units, [field.key]: value } } : old,
                          );
                          setStore((current) => ({
                            ...current,
                            unitPrefs: {
                              ...current.unitPrefs,
                              [`${calculator.id}.${field.key}`]: value,
                            },
                          }));
                        }}
                      />
                    ) : null}
                    {field.unit &&
                    isComposite(state.units[field.key] ?? field.defaultUnit ?? "") ? (
                      <Field
                        label="Additional inches"
                        keyboardType="decimal-pad"
                        value={state.subs[field.key] ?? ""}
                        onChangeText={(value) =>
                          setState((old) =>
                            old ? { ...old, subs: { ...old.subs, [field.key]: value } } : old,
                          )
                        }
                      />
                    ) : null}
                  </>
                )}
                {field.helpEn ? <Copy>{field.helpEn}</Copy> : null}
              </View>
            ),
          )}
          <Button
            title="Reset values"
            variant="secondary"
            onPress={() => setState(initialState(calculator, unitPrefs))}
          />
        </Panel>
        {result.warning ? <Copy>{result.warning.en}</Copy> : null}
        {result.rows.length > 1 ? (
          <Panel title="All results" category={baseCategory(calculator.category)}>
            {result.rows
              .filter((row) => row.key !== result.primary?.key)
              .map((row) => (
                <RecordRow
                  key={row.key}
                  title={row.labelEn}
                  category={baseCategory(calculator.category)}
                  amount={`${row.format === "currency" ? currency(result.outputs[row.key] ?? 0, row.precision) : number(result.outputs[row.key] ?? 0, row.precision)} ${row.unitEn ?? ""}`}
                />
              ))}
          </Panel>
        ) : null}
        {calculator.formula?.length ? (
          <Panel title="How it is calculated" category={baseCategory(calculator.category)}>
            {calculator.formula.map((line, index) => (
              <Copy key={index}>{line}</Copy>
            ))}
          </Panel>
        ) : null}
        {calculator.notesEn ? <Copy>{calculator.notesEn}</Copy> : null}
        {!result.empty && !fieldErrors.size ? (
          <>
            <Button title="Save to history" onPress={save} />
            <Button title="Share result" variant="secondary" onPress={share} />
          </>
        ) : null}
      </Screen>
    );
  }

  if (tab === "settings")
    return (
      <Screen title="Calculator settings" parent="Calculators" onBack={back}>
        <Panel title="Local assumptions" category="reports">
          <Copy>
            These values, favorites, recent tools and calculation history are kept on this device.
          </Copy>
          <Choices
            title="Bigha region"
            items={[
              ...BIGHA_PRESETS.map((preset) =>
                option(preset.key, `${preset.labelEn} — ${number(preset.sqft, 0)} sq ft`),
              ),
              option("custom", "Custom"),
            ]}
            value={
              BIGHA_PRESETS.find((preset) => preset.sqft === settings.bighaSqft)?.key ?? "custom"
            }
            onChange={(key) => {
              const preset = BIGHA_PRESETS.find((item) => item.key === key);
              if (preset) updateSetting("bighaSqft", String(preset.sqft));
            }}
          />
          <Field
            label="Bigha size (sq ft)"
            keyboardType="decimal-pad"
            value={String(settings.bighaSqft)}
            onChangeText={(v) => updateSetting("bighaSqft", v)}
          />
          <Field
            label="Trolley capacity (cft)"
            keyboardType="decimal-pad"
            value={String(settings.trolleyCft)}
            onChangeText={(v) => updateSetting("trolleyCft", v)}
          />
          <Field
            label="6-wheel tipper capacity (cft)"
            keyboardType="decimal-pad"
            value={String(settings.tipper6Cft)}
            onChangeText={(v) => updateSetting("tipper6Cft", v)}
          />
          <Field
            label="10-wheel tipper capacity (cft)"
            keyboardType="decimal-pad"
            value={String(settings.tipper10Cft)}
            onChangeText={(v) => updateSetting("tipper10Cft", v)}
          />
        </Panel>
      </Screen>
    );
  if (tab === "history")
    return (
      <Screen title="Calculation history" parent="Calculators" onBack={back}>
        {history.length ? (
          history.map((item) => (
            <RecordRow
              key={item.id}
              title={item.label}
              category="reports"
              subtitle={new Date(Number(item.id)).toLocaleString("en-IN")}
              onPress={() => {
                const calc = allowed.find((entry) => entry.id === item.calcId);
                if (calc) open(calc, item.state);
              }}
            />
          ))
        ) : (
          <EmptyState
            category="reports"
            title="No saved calculations yet"
            detail="Save a result to find it here."
          />
        )}
        {history.length ? (
          <Button
            title="Clear history"
            variant="secondary"
            onPress={() => setStore((current) => ({ ...current, history: [] }))}
          />
        ) : null}
      </Screen>
    );
  const tabs: Choice[] = [
    option("all", "All"),
    option("recent", "Recent"),
    option("favourites", "Favourites"),
    option("history", "History"),
    option("settings", "Settings"),
  ];
  return (
    <Screen
      title="Calculators"
      onBack={back}
      list={{
        data: visible.map((item) => ({ id: item.id, calculator: item })),
        renderItem: (item) => (
          <RecordRow
            title={item.calculator.nameEn}
            subtitle={`${CATEGORY_LABELS[item.calculator.category].en} · ${item.calculator.useEn ?? ""}`}
            category={baseCategory(item.calculator.category)}
            onPress={() => open(item.calculator)}
          />
        ),
      }}
    >
      <Copy>
        Construction, quantity, cost, fleet and unit calculators · {ALL_CALCULATORS.length} tools
      </Copy>
      <Choices
        title="Calculator section"
        items={tabs}
        value={tab}
        onChange={(value) => setTab(value as Tab)}
      />
      <InlineBanner placement="calculators" />
      {tab === "all" ? (
        <>
          <Field
            label="Search calculators"
            value={search}
            onChangeText={setSearch}
            placeholder="Try steel, bigha or concrete"
          />
          <Choices
            title="Category"
            items={[
              option("all", "All categories"),
              ...ROLE_CATEGORIES[role].map((key) => option(key, CATEGORY_LABELS[key].en)),
            ]}
            value={category}
            onChange={(value) => setCategory(value as CalcCategory | "all")}
          />
        </>
      ) : null}
      {!visible.length ? (
        <EmptyState
          category="reports"
          title={tab === "favourites" ? "No favourites yet" : "No calculators found"}
        />
      ) : null}
    </Screen>
  );
}
