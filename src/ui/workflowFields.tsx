import { Button, Copy, Field } from "./primitives";

export type Choice = { id: string; name: string };

export function Choices({ title, items, value, onChange }: {
  title: string; items: Choice[]; value?: string; onChange: (id: string) => void;
}) {
  return <>
    <Copy>{title}</Copy>
    {!items.length ? <Copy>No available options.</Copy> : null}
    {items.map((item) => <Button key={item.id} title={item.name} variant={item.id===value ? "primary":"secondary"} onPress={() => onChange(item.id)} />)}
  </>;
}

export function Amount({ title, value, onChange }: { title: string; value: string; onChange: (value: string) => void }) {
  return <Field label={title} keyboardType="decimal-pad" value={value} onChangeText={onChange} />;
}

export const option = (id: string, name = id) => ({ id, name });
export const dateToday = () => new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date());
