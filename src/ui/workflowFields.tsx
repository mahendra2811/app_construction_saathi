import { useState } from "react";
import { Button, Copy, Field } from "./primitives";

export type Choice = { id: string; name: string };

export function Choices({ title, items, value, onChange, error }: {
  title: string; items: Choice[]; value?: string; onChange: (id: string) => void; error?: string;
}) {
  return <>
    <Copy>{title}</Copy>
    {!items.length ? <Copy>No available options.</Copy> : null}
    {items.map((item) => <Button key={item.id} title={item.name} variant={item.id===value ? "primary":"secondary"} onPress={() => onChange(item.id)} />)}
    {error ? <Copy error>{error}</Copy> : null}
  </>;
}

export function Amount({ title, value, onChange, error }: { title: string; value: string; onChange: (value: string) => void; error?: string }) {
  return <Field label={title} keyboardType="decimal-pad" value={value} onChangeText={onChange} error={error} />;
}

export const option = (id: string, name = id) => ({ id, name });
export const dateToday = () => new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date());

export function daysAgo(days: number, base = dateToday()) {
  const midnight = new Date(`${base}T00:00:00Z`);
  midnight.setUTCDate(midnight.getUTCDate() - days);
  return midnight.toISOString().slice(0, 10);
}

export function dateError(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Enter a date in YYYY-MM-DD format.";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (value.startsWith("0000-") || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return "Enter a real calendar date.";
}

export function businessDateError(value: string | undefined, role: string, policy?: { today: string; window?: number | null }) {
  const invalid = dateError(value);
  if (invalid || !value) return invalid;
  const window = policy ? policy.window : role === "supervisor" ? 1 : role === "driver" ? 2 : role === "site_manager" ? 7 : undefined;
  if (value > (policy?.today ?? daysAgo(-1))) return "Choose a current business date.";
  if (window != null && value < daysAgo(window, policy?.today)) return `Your role can backdate this entry by up to ${window} days.`;
}

export function periodError(from: string, to: string, limit: number) {
  if (dateError(from) || dateError(to)) return;
  if (from > to) return "The end date must be on or after the start date.";
  if ((Date.parse(to) - Date.parse(from)) / 86_400_000 + 1 > limit) return `Select a period of up to ${limit} days.`;
}

export function BusinessDate({ value, onChange, error, label = "Business date", today = dateToday(), window }: {
  value: string; onChange: (date: string) => void; error?: string; label?: string; today?: string; window?: number | null;
}) {
  const [editing, setEditing] = useState(false);
  const yesterday = daysAgo(1, today);
  return <>
    <Copy>{label} · {value || "Select a date"}</Copy>
    <Button title="Today" variant={value === today && !editing ? "primary" : "secondary"} onPress={() => { setEditing(false); onChange(today); }} />
    {window!==0?<Button title="Yesterday" variant={value === yesterday && !editing ? "primary" : "secondary"} onPress={() => { setEditing(false); onChange(yesterday); }} />:null}
    {window!==0&&window!==1?<Button title="Other date" variant="secondary" onPress={() => setEditing(!editing)} />:null}
    {editing ? <Field label={`${label} (YYYY-MM-DD)`} value={value} onChangeText={onChange} error={error} maxLength={10} /> : error ? <Copy error>{error}</Copy> : null}
  </>;
}

export function DatePeriod({ from, to, onChange, showErrors, limit, today = dateToday() }: {
  from: string; to: string; onChange: (from: string, to: string) => void; showErrors: boolean; limit: number; today?: string;
}) {
  return <>
    <Choices title="Quick period" items={[option("1","Today"), option("2","Last 2 days"), option("7","Last 7 days")]}
      value={to === today ? [1, 2, 7].find((days) => daysAgo(days - 1,today) === from)?.toString() : undefined}
      onChange={(days) => onChange(daysAgo(Number(days) - 1,today), today)} />
    <Field label="From (YYYY-MM-DD)" value={from} maxLength={10} onChangeText={(value) => onChange(value, to)} error={showErrors ? dateError(from) : undefined} />
    <Field label="To (YYYY-MM-DD)" value={to} maxLength={10} onChangeText={(value) => onChange(from, value)} error={showErrors ? dateError(to) ?? periodError(from, to, limit) : undefined} />
  </>;
}

export type HistoryRange = { from: string; to: string };

export function HistoryPeriod({ range, onChange, today = dateToday() }: {
  range?: HistoryRange; onChange: (range?: HistoryRange) => void; today?: string;
}) {
  const [draft, setDraft] = useState<HistoryRange>();
  const [checked, setChecked] = useState(false);
  const quick = !range ? "all" : range.to === today && range.from === daysAgo(1,today) ? "2" :
    range.to === today && range.from === daysAgo(6,today) ? "7" : "custom";
  return <>
    <Choices title="History period" items={[option("all","All dates"),option("2","Last 2 days"),option("7","Last 7 days"),option("custom","Custom dates")]}
      value={draft ? "custom" : quick} onChange={(choice) => {
        setChecked(false);
        if (choice === "custom") { setDraft(range??{from:daysAgo(6,today),to:today}); return; }
        setDraft(undefined);
        onChange(choice === "all" ? undefined : {from:daysAgo(Number(choice)-1,today),to:today});
      }}/>
    {draft ? <>
      <DatePeriod from={draft.from} to={draft.to} showErrors={checked} today={today} limit={367} onChange={(from,to)=>setDraft({from,to})}/>
      <Button title="Apply period" onPress={()=>{
        setChecked(true);
        if(dateError(draft.from)||dateError(draft.to)||periodError(draft.from,draft.to,367)) return;
        onChange(draft);setDraft(undefined);
      }}/>
      <Button title="Cancel date edit" variant="secondary" onPress={()=>setDraft(undefined)}/>
    </> : null}
  </>;
}
