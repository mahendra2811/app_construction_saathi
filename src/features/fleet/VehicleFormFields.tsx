import { Button, Copy, Field } from "@/src/ui/primitives";
import { Choices, dateError, option } from "@/src/ui/workflowFields";

export const documentTypes = {
  RC: "Registration certificate",
  INSURANCE: "Insurance",
  PUC: "Pollution certificate",
  FITNESS: "Fitness certificate",
  PERMIT: "Permit",
};
export type VehicleField = {
  key: string;
  label: string;
  type: "text" | "number" | "select";
  required: boolean;
  options?: string[];
};
type Values = Record<string, string>;

export function vehicleValueError(field: VehicleField, value?: string) {
  const input = value?.trim();
  if (!input) return field.required ? "Enter " + field.label + "." : undefined;
  if (field.type === "number" && !/^-?\d{1,13}(\.\d{1,3})?$/.test(input))
    return "Enter a number with up to three decimals.";
  if (field.type === "select" && !field.options?.includes(input))
    return "Choose an available option.";
  if (input.length > 120) return "Keep the value to 120 characters.";
}

export function VehicleMetadata({
  fields,
  values,
  documents,
  onValue,
  onDate,
  checked,
}: {
  fields: VehicleField[];
  values: Values;
  documents: Values;
  onValue: (key: string, value: string) => void;
  onDate: (key: string, value: string) => void;
  checked: boolean;
}) {
  return (
    <>
      {fields.map((field) => {
        const label = field.required ? field.label : field.label + " (optional)";
        const error = checked ? vehicleValueError(field, values[field.key]) : undefined;
        return field.type === "select" ? (
          <Choices
            key={field.key}
            title={label}
            error={error}
            value={values[field.key] ?? ""}
            items={[
              ...(field.required ? [] : [option("", "None")]),
              ...(field.options ?? []).map((value) => option(value)),
            ]}
            onChange={(value) => onValue(field.key, value)}
          />
        ) : (
          <Field
            key={field.key}
            label={label}
            error={error}
            keyboardType={field.type === "number" ? "decimal-pad" : "default"}
            value={values[field.key] ?? ""}
            onChangeText={(value) => onValue(field.key, value)}
          />
        );
      })}
      <Copy>Document expiry dates are optional.</Copy>
      {Object.entries(documentTypes).map(([key, label]) => (
        <Field
          key={key}
          label={label + " expiry (YYYY-MM-DD)"}
          maxLength={10}
          value={documents[key] ?? ""}
          error={checked && documents[key] ? dateError(documents[key]) : undefined}
          onChangeText={(value) => onDate(key, value)}
        />
      ))}
    </>
  );
}

export function VehicleTypeFields({
  fields,
  checked,
  onChange,
  onAdd,
}: {
  fields: VehicleField[];
  checked: boolean;
  onChange: (fields: VehicleField[]) => void;
  onAdd: () => void;
}) {
  function set(key: string, values: Partial<VehicleField>) {
    onChange(fields.map((field) => (key === field.key ? { ...field, ...values } : field)));
  }
  return (
    <>
      {fields.map((field) => (
        <CopyField
          key={field.key}
          field={field}
          checked={checked}
          onChange={(values) => set(field.key, values)}
          onRemove={() => onChange(fields.filter((item) => item.key !== field.key))}
        />
      ))}
      <Button
        title="Add vehicle field"
        variant="secondary"
        disabled={fields.length >= 12}
        onPress={onAdd}
      />
    </>
  );
}

function CopyField({
  field,
  checked,
  onChange,
  onRemove,
}: {
  field: VehicleField;
  checked: boolean;
  onChange: (values: Partial<VehicleField>) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <Field
        label="Vehicle field label"
        maxLength={60}
        value={field.label}
        error={checked && !field.label.trim() ? "Enter a field label." : undefined}
        onChangeText={(label) => onChange({ label })}
      />
      <Choices
        title="Input type"
        value={field.type}
        items={[
          option("text", "Text"),
          option("number", "Number"),
          option("select", "Choice list"),
        ]}
        onChange={(type) => onChange({ type: type as VehicleField["type"] })}
      />
      {field.type === "select" ? (
        <Field
          label="Choices (comma separated)"
          value={field.options?.join(",") ?? ""}
          error={
            checked && !field.options?.some((value) => value.trim())
              ? "Enter at least one choice."
              : undefined
          }
          onChangeText={(value) => onChange({ options: value.split(",") })}
        />
      ) : null}
      <Button
        title={field.required ? "Required" : "Optional"}
        variant="secondary"
        onPress={() => onChange({ required: !field.required })}
      />
      <Button title="Remove field" variant="secondary" onPress={onRemove} />
    </>
  );
}
