import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Loading, Screen } from "@/src/ui/primitives";
import { Panel, SectionLink } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import type { Workspace } from "../foundation/choices";

const catalog = [
  {
    key: "expense",
    title: "Expense (direct entry)",
    fields: [
      ["remark", "Remark"],
      ["vendor", "Vendor"],
    ],
  },
  {
    key: "expenseRequest",
    title: "Expense request (worker/driver)",
    fields: [
      ["remark", "Remark"],
      ["vendor", "Vendor"],
    ],
  },
  { key: "fuel", title: "Fuel", fields: [["odometer", "Odometer reading"]] },
  { key: "damage", title: "Vehicle damage", fields: [["note", "Note"]] },
  { key: "progress", title: "Progress", fields: [] },
  { key: "materialEntry", title: "Material entry", fields: [["remark", "Remark"]] },
  { key: "complaint", title: "Complaint", fields: [] },
  { key: "vehicleSwitch", title: "Vehicle switch", fields: [["note", "Note"]] },
] as const;
type FormKey = (typeof catalog)[number]["key"];
type FieldState = { visible: boolean; required: boolean };
type FormsState = Partial<Record<FormKey, { fields: Record<string, FieldState> }>>;

export function FormConfigurationSettings({
  workspace,
  onBack,
}: {
  workspace: Workspace;
  onBack: () => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [selected, setSelected] = useState<FormKey>();
  const [draft, setDraft] = useState<FormsState>();
  const query = useQuery({
    queryKey: ["form-policy-settings", workspace.grant_id, workspace.site_id],
    queryFn: ({ signal }) =>
      queryRpc<{ effective: { formsConfig?: FormsState } }>(
        "form_policy_settings",
        { p_grant: workspace.grant_id, p_site: workspace.site_id },
        signal,
      ),
  });
  const saved = query.data?.effective.formsConfig ?? {};
  const values = draft ?? saved;
  const form = catalog.find((item) => item.key === selected);
  function fieldValue(key: string): FieldState {
    return values[selected!]?.fields[key] ?? { visible: true, required: false };
  }
  function updateField(key: string, patch: Partial<FieldState>) {
    const current = fieldValue(key);
    setDraft({
      ...values,
      [selected!]: { fields: { ...values[selected!]?.fields, [key]: { ...current, ...patch } } },
    });
    action.resetFeedback();
  }
  function save() {
    action.run(async () => {
      const result = {
        ...values,
        [selected!]: {
          fields: Object.fromEntries(form!.fields.map(([key]) => [key, fieldValue(key)])),
        },
      };
      await queryRpc("site_form_configuration_save", {
        p_grant: workspace.grant_id,
        p_forms: result,
      });
      setDraft(undefined);
      await cache.invalidateQueries({ queryKey: ["form-policy-settings", workspace.grant_id] });
      return "Form settings saved.";
    });
  }
  return (
    <Screen
      title={form?.title ?? "Form configuration"}
      parent="Company admin"
      refresh={queryRefresh(query)}
      unsaved={Boolean(draft)}
      onBack={() => {
        if (action.busy) return;
        if (selected) {
          setSelected(undefined);
          action.resetFeedback();
        } else onBack();
      }}
    >
      {query.isPending ? <Loading /> : null}
      {query.error ? (
        <>
          <Copy error>{query.error.message}</Copy>
          <Button
            title="Retry"
            onPress={() => {
              void query.refetch();
            }}
          />
        </>
      ) : null}
      {!form ? (
        <Panel title="Configure forms" category="sites">
          {catalog.map((item) => (
            <SectionLink
              key={item.key}
              title={item.title}
              category="sites"
              icon="sliders-horizontal"
              onPress={() => {
                setSelected(item.key);
                action.resetFeedback();
              }}
            />
          ))}
          <Copy>Photo and voice recording controls are not available in this Android app.</Copy>
        </Panel>
      ) : (
        <Panel title="Form configuration" category="sites">
          {!form.fields.length ? (
            <Copy>This form has no configurable non-photo fields in Construction Saathi.</Copy>
          ) : null}
          {form.fields.map(([key, label]) => {
            const setting = fieldValue(key);
            return (
              <Panel key={key} title={label} category="sites">
                <Button
                  title={setting.visible ? "Shown" : "Hidden"}
                  variant={setting.visible ? "primary" : "secondary"}
                  onPress={() => updateField(key, { visible: !setting.visible })}
                />
                <Button
                  title={setting.required ? "Required" : "Optional"}
                  variant={setting.required ? "primary" : "secondary"}
                  onPress={() => updateField(key, { required: !setting.required })}
                />
              </Panel>
            );
          })}
          {action.error ? <Copy error>{action.error}</Copy> : null}
          {action.message ? <Copy>{action.message}</Copy> : null}
          {form.fields.length ? (
            <Button
              title="Save settings"
              disabled={action.busy || query.isPending || Boolean(query.error)}
              onPress={save}
            />
          ) : null}
        </Panel>
      )}
    </Screen>
  );
}
