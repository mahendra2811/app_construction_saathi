import { useEffect, useState, type ComponentProps } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform, Pressable, Text, View } from "react-native";
import { Button, Copy, Field } from "./primitives";
import { EmptyState, FilterChips, Panel, SectionLink } from "./techBuilderViews";

export type Choice = { id: string; name: string };

export function SiteField({
  items,
  value,
  onChange,
  error,
}: {
  items: Choice[];
  value?: string | null;
  onChange: (id: string) => void;
  error?: string;
}) {
  useEffect(() => {
    if (items.length === 1 && value !== items[0]?.id) onChange(items[0]!.id);
  }, [items, onChange, value]);
  if (items.length === 1) {
    return (
      <>
        <Copy>Site · {items[0]!.name}</Copy>
        {error ? <Copy error>{error}</Copy> : null}
      </>
    );
  }
  if (items.length > 1) {
    return (
      <Choices
        title="Site"
        items={items}
        value={value ?? undefined}
        onChange={onChange}
        error={error}
      />
    );
  }
  return <Copy error>{error ?? "No accessible sites are available."}</Copy>;
}

export function Choices({
  title,
  items,
  value,
  onChange,
  error,
  dropdown = false,
}: {
  title: string;
  items: Choice[];
  value?: string;
  onChange: (id: string) => void;
  error?: string;
  dropdown?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  if (items.length > 1 || dropdown) {
    const searchable = items.length > 7;
    const selected = items.find((item) => item.id === value);
    const matches = items.filter((item) =>
      item.name.toLowerCase().includes(search.trim().toLowerCase()),
    );
    return (
      <>
        <SectionLink
          title={title}
          subtitle={selected?.name ?? "Choose an option"}
          category="sites"
          icon="list-dashes"
          onPress={() => {
            setExpanded(!expanded);
            setSearch("");
          }}
        />
        {expanded ? (
          <Panel>
            {searchable ? (
              <Field
                label={"Search " + title.toLowerCase()}
                value={search}
                onChangeText={setSearch}
              />
            ) : null}
            {matches.length ? (
              matches.slice(0, 30).map((item) => (
                <SectionLink
                  key={item.id}
                  title={item.name}
                  category="sites"
                  onPress={() => {
                    onChange(item.id);
                    setExpanded(false);
                    setSearch("");
                  }}
                />
              ))
            ) : (
              <EmptyState category="sites" title="No matching options" />
            )}
            {searchable && matches.length > 30 ? (
              <Copy>Refine your search to see more options.</Copy>
            ) : null}
          </Panel>
        ) : null}
        {error ? <Copy error>{error}</Copy> : null}
      </>
    );
  }
  if (!items.length)
    return (
      <>
        <Copy>{title}</Copy>
        <Copy>No available options.</Copy>
        {error ? <Copy error>{error}</Copy> : null}
      </>
    );
  return (
    <>
      <FilterChips label={title} choices={items} value={value} onChange={onChange} />
      {error ? <Copy error>{error}</Copy> : null}
    </>
  );
}

export function MultiChoices({
  title,
  items,
  values,
  onChange,
  error,
}: {
  title: string;
  items: Choice[];
  values: string[];
  onChange: (ids: string[]) => void;
  error?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const selectedNames = items.filter((item) => values.includes(item.id)).map((item) => item.name);
  const summary =
    selectedNames.length === 0
      ? "Choose one or more"
      : selectedNames.length === 1
        ? selectedNames[0]
        : `${selectedNames.length} selected`;
  const searchable = items.length > 7;
  const matches = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      {items.length ? (
        <>
          <SectionLink
            title={title}
            subtitle={summary}
            category="sites"
            icon="list-dashes"
            onPress={() => {
              setExpanded(!expanded);
              setSearch("");
            }}
          />
          {expanded ? (
            <Panel>
              {searchable ? (
                <Field
                  label={`Search ${title.toLowerCase()}`}
                  value={search}
                  onChangeText={setSearch}
                />
              ) : null}
              {matches.length ? (
                matches.slice(0, 30).map((item) => {
                  const selected = values.includes(item.id);
                  return (
                    <Button
                      key={item.id}
                      title={item.name}
                      icon={selected ? "check-circle" : undefined}
                      variant={selected ? "primary" : "secondary"}
                      onPress={() =>
                        onChange(
                          selected ? values.filter((id) => id !== item.id) : [...values, item.id],
                        )
                      }
                    />
                  );
                })
              ) : (
                <EmptyState category="sites" title="No matching options" />
              )}
              {searchable && matches.length > 30 ? (
                <Copy>Refine your search to see more options.</Copy>
              ) : null}
              <Button
                title="Done"
                variant="secondary"
                onPress={() => {
                  setExpanded(false);
                  setSearch("");
                }}
              />
            </Panel>
          ) : null}
        </>
      ) : (
        <>
          <Copy>{title}</Copy>
          <Copy>No available options.</Copy>
        </>
      )}
      {error ? <Copy error>{error}</Copy> : null}
    </>
  );
}

export function Amount({
  title,
  value,
  onChange,
  error,
  inputRef,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  inputRef?: ComponentProps<typeof Field>["ref"];
}) {
  return (
    <Field
      ref={inputRef}
      label={title}
      keyboardType="decimal-pad"
      value={value}
      onChangeText={onChange}
      error={error}
    />
  );
}

export const option = (id: string, name = id) => ({ id, name });
export const dateToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

export function daysAgo(days: number, base = dateToday()) {
  const midnight = new Date(`${base}T00:00:00Z`);
  midnight.setUTCDate(midnight.getUTCDate() - days);
  return midnight.toISOString().slice(0, 10);
}

export function dateError(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Enter a date in YYYY-MM-DD format.";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (
    value.startsWith("0000-") ||
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  )
    return "Enter a real calendar date.";
}

export function businessDateError(
  value: string | undefined,
  role: string,
  policy?: { today: string; window?: number | null },
) {
  const invalid = dateError(value);
  if (invalid || !value) return invalid;
  const window = policy
    ? policy.window
    : role === "supervisor"
      ? 1
      : role === "driver"
        ? 2
        : role === "site_manager"
          ? 7
          : undefined;
  if (value > (policy?.today ?? daysAgo(-1))) return "Choose a current business date.";
  if (window != null && value < daysAgo(window, policy?.today))
    return `Your role can backdate this entry by up to ${window} days.`;
}

export function periodError(from: string, to: string, limit: number) {
  if (dateError(from) || dateError(to)) return;
  if (from > to) return "The end date must be on or after the start date.";
  if ((Date.parse(to) - Date.parse(from)) / 86_400_000 + 1 > limit)
    return `Select a period of up to ${limit} days.`;
}

export function BusinessDate({
  value,
  onChange,
  error,
  label = "Business date",
  today = dateToday(),
  window,
}: {
  value: string;
  onChange: (date: string) => void;
  error?: string;
  label?: string;
  today?: string;
  window?: number | null;
  inputRef?: ComponentProps<typeof Field>["ref"];
}) {
  const [editing, setEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const yesterday = daysAgo(1, today);
  const minDate = window == null ? undefined : daysAgo(window, today);
  return (
    <>
      <FilterChips
        label={label + " · " + (value || "Select a date")}
        choices={[
          option(today, "Today"),
          ...(window === 0 ? [] : [option(yesterday, "Yesterday")]),
          ...(window === 0 || window === 1 ? [] : [option("custom", "Other date")]),
        ]}
        value={editing ? "custom" : value}
        onChange={(choice) => {
          if (choice === "custom") {
            setEditing(!editing);
            return;
          }
          setEditing(false);
          onChange(choice);
        }}
      />
      {editing ? (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${value || "Choose date"}`}
            onPress={() => setPickerOpen(true)}
            style={{
              minHeight: 56,
              justifyContent: "center",
              paddingHorizontal: 16,
              borderWidth: 1,
              borderColor: error ? "#B91C1C" : "#D1D5DB",
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 16, color: "#111827" }}>
              {value ? fleetDateLabel(value) : "Choose date"}
            </Text>
          </Pressable>
          {pickerOpen ? (
            <DateTimePicker
              value={value ? new Date(`${value}T12:00:00`) : new Date(`${today}T12:00:00`)}
              mode="date"
              display={Platform.OS === "android" ? "calendar" : "default"}
              minimumDate={minDate ? new Date(`${minDate}T00:00:00`) : undefined}
              maximumDate={new Date(`${today}T23:59:59`)}
              onChange={(event, selected) => {
                setPickerOpen(false);
                if (event.type === "set" && selected) {
                  const year = selected.getFullYear();
                  const month = String(selected.getMonth() + 1).padStart(2, "0");
                  const day = String(selected.getDate()).padStart(2, "0");
                  onChange(`${year}-${month}-${day}`);
                }
              }}
            />
          ) : null}
          {error ? <Copy error>{error}</Copy> : null}
        </View>
      ) : error ? (
        <Copy error>{error}</Copy>
      ) : null}
    </>
  );
}

function fleetDateLabel(value: string) {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export function DatePeriod({
  from,
  to,
  onChange,
  showErrors,
  limit,
  today = dateToday(),
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  showErrors: boolean;
  limit: number;
  today?: string;
}) {
  return (
    <>
      <Choices
        title="Quick period"
        items={[option("1", "Today"), option("2", "Last 2 days"), option("7", "Last 7 days")]}
        value={
          to === today
            ? [1, 2, 7].find((days) => daysAgo(days - 1, today) === from)?.toString()
            : undefined
        }
        onChange={(days) => onChange(daysAgo(Number(days) - 1, today), today)}
      />
      <Field
        label="From (YYYY-MM-DD)"
        value={from}
        maxLength={10}
        onChangeText={(value) => onChange(value, to)}
        error={showErrors ? dateError(from) : undefined}
      />
      <Field
        label="To (YYYY-MM-DD)"
        value={to}
        maxLength={10}
        onChangeText={(value) => onChange(from, value)}
        error={showErrors ? (dateError(to) ?? periodError(from, to, limit)) : undefined}
      />
    </>
  );
}

export type HistoryRange = { from: string; to: string };

export function HistoryPeriod({
  range,
  onChange,
  today = dateToday(),
}: {
  range?: HistoryRange;
  onChange: (range?: HistoryRange) => void;
  today?: string;
}) {
  const [draft, setDraft] = useState<HistoryRange>();
  const [checked, setChecked] = useState(false);
  const quick = !range
    ? "all"
    : range.to === today && range.from === daysAgo(1, today)
      ? "2"
      : range.to === today && range.from === daysAgo(6, today)
        ? "7"
        : "custom";
  return (
    <>
      <Choices
        title="History period"
        items={[
          option("all", "All dates"),
          option("2", "Last 2 days"),
          option("7", "Last 7 days"),
          option("custom", "Custom dates"),
        ]}
        value={draft ? "custom" : quick}
        onChange={(choice) => {
          setChecked(false);
          if (choice === "custom") {
            setDraft(range ?? { from: daysAgo(6, today), to: today });
            return;
          }
          setDraft(undefined);
          onChange(
            choice === "all" ? undefined : { from: daysAgo(Number(choice) - 1, today), to: today },
          );
        }}
      />
      {draft ? (
        <>
          <DatePeriod
            from={draft.from}
            to={draft.to}
            showErrors={checked}
            today={today}
            limit={367}
            onChange={(from, to) => setDraft({ from, to })}
          />
          <Button
            title="Apply period"
            onPress={() => {
              setChecked(true);
              if (
                dateError(draft.from) ||
                dateError(draft.to) ||
                periodError(draft.from, draft.to, 367)
              )
                return;
              onChange(draft);
              setDraft(undefined);
            }}
          />
          <Button
            title="Cancel date edit"
            variant="secondary"
            onPress={() => setDraft(undefined)}
          />
        </>
      ) : null}
    </>
  );
}
