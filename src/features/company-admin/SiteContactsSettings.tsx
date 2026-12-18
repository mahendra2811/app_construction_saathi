import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as Crypto from "expo-crypto";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { Panel } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import type { Workspace } from "../foundation/choices";

const kinds = ["POLICE", "AMBULANCE", "HOSPITAL", "FIRE", "SITE_OFFICE", "OTHER"] as const;
type Contact = { id: string; kind: (typeof kinds)[number]; label: string; phone: string };
const kindLabel = (kind: Contact["kind"]) =>
  ({
    POLICE: "Police",
    AMBULANCE: "Ambulance",
    HOSPITAL: "Hospital",
    FIRE: "Fire",
    SITE_OFFICE: "Site office",
    OTHER: "Other",
  })[kind];
const phoneValid = (value: string) => /^\+?[0-9]{8,15}$/.test(value.replace(/[\s()-]/g, ""));

export function SiteContactsSettings({
  workspace,
  onBack,
}: {
  workspace: Workspace;
  onBack: () => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [draft, setDraft] = useState<Contact[]>();
  const [checked, setChecked] = useState(false);
  const contacts = useQuery({
    queryKey: ["site-contacts", workspace.grant_id],
    queryFn: ({ signal }) =>
      queryRpc<Contact[]>("site_contacts_get", { p_grant: workspace.grant_id }, signal),
  });
  const rows = draft ?? contacts.data ?? [];
  const invalid =
    rows.length > 20 ||
    rows.some(
      (row) => !row.label.trim() || row.label.trim().length > 100 || !phoneValid(row.phone),
    );
  const change = (index: number, values: Partial<Contact>) => {
    action.resetFeedback();
    setDraft(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...values } : row)));
  };
  return (
    <Screen
      title="Emergency contacts"
      refresh={queryRefresh(contacts)}
      unsaved={Boolean(draft)}
      parent="Company admin"
      onBack={() => {
        if (!action.busy) onBack();
      }}
    >
      <Panel title="Site contacts" category="sites">
        <Copy>Contacts are visible to people working at this site. Add up to 20 contacts.</Copy>
        {contacts.isPending ? <Loading /> : null}
        {contacts.error ? (
          <>
            <Copy error>{contacts.error.message}</Copy>
            <Button
              title="Retry"
              onPress={() => {
                void contacts.refetch();
              }}
            />
          </>
        ) : null}
        {rows.map((row, index) => (
          <Panel key={row.id} title={`Contact ${index + 1}`} category="sites">
            <Copy>Kind</Copy>
            {kinds.map((kind) => (
              <Button
                key={kind}
                title={kindLabel(kind)}
                variant={row.kind === kind ? "primary" : "secondary"}
                onPress={() => change(index, { kind })}
              />
            ))}
            <Field
              label="Label"
              maxLength={100}
              value={row.label}
              onChangeText={(label) => change(index, { label })}
              error={checked && !row.label.trim() ? "Enter a contact label." : undefined}
            />
            <Field
              label="Phone"
              keyboardType="phone-pad"
              value={row.phone}
              onChangeText={(phone) => change(index, { phone })}
              error={checked && !phoneValid(row.phone) ? "Enter a valid phone number." : undefined}
            />
            <Button
              title="Remove contact"
              variant="secondary"
              onPress={() => {
                action.resetFeedback();
                setDraft(rows.filter((_, i) => i !== index));
              }}
            />
          </Panel>
        ))}
        {!rows.length && contacts.isSuccess ? <Copy>No emergency contacts added.</Copy> : null}
        <Button
          title="Add contact"
          variant="secondary"
          disabled={rows.length >= 20}
          onPress={() => {
            action.resetFeedback();
            setDraft([...rows, { id: Crypto.randomUUID(), kind: "POLICE", label: "", phone: "" }]);
          }}
        />
        {action.error ? <Copy error>{action.error}</Copy> : null}
        {action.message ? <Copy>{action.message}</Copy> : null}
        <Button
          title="Save contacts"
          disabled={action.busy || contacts.isPending || Boolean(contacts.error)}
          onPress={() => {
            setChecked(true);
            if (invalid) return;
            action.run(async () => {
              await queryRpc("site_contacts_save", {
                p_grant: workspace.grant_id,
                p_contacts: rows.map(({ kind, label, phone }) => ({
                  kind,
                  label: label.trim(),
                  phone,
                })),
              });
              setDraft(undefined);
              setChecked(false);
              await cache.invalidateQueries({ queryKey: ["site-contacts"] });
              return "Contacts saved.";
            });
          }}
        />
      </Panel>
    </Screen>
  );
}
