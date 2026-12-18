import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, RecordRow } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import { rupees } from "../money/paise";
import { roleLabels, type Workspace } from "./choices";

type ProfileData = {
  name: string;
  email: string;
  site: string | null;
  person: {
    id: string;
    phone: string;
    guardianName: string | null;
    guardianPhone: string | null;
  } | null;
  money: { id: string; kind: string; date: string; amountPaise: string; state: string }[];
};

export function Profile({
  account,
  workspace,
  onBack,
}: {
  account: string;
  workspace: Workspace;
  onBack: () => void;
}) {
  const grant = workspace.grant_id;
  const query = useQuery({
    queryKey: ["workspace-profile", account, grant],
    queryFn: ({ signal }) => queryRpc<ProfileData>("workspace_profile", { p_grant: grant }, signal),
  });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [checked, setChecked] = useState(false);
  const action = useAction();
  const data = query.data;
  const person = data?.person;
  const canAdd = person && !person.guardianName && !person.guardianPhone;
  const validName = name.trim().length > 0;
  const validPhone = /^\d{10}$/.test(phone.trim());
  return (
    <Screen
      title="Profile"
      eyebrow={workspace.company_name}
      onBack={onBack}
      navigationDisabled={action.busy}
      unsaved={Boolean(canAdd && (name || phone))}
      refresh={queryRefresh(query)}
    >
      {query.isPaused && !query.data ? (
        <Copy>Reconnect to load your profile.</Copy>
      ) : query.isPending ? (
        <Loading label="Loading profile" skeleton />
      ) : null}
      {query.error ? <Copy error>{query.error.message}</Copy> : null}
      {data ? (
        <>
          <Panel title="My details" category="people">
            <RecordRow
              title={data.name}
              subtitle={data.email}
              status={roleLabels[workspace.role]}
              category="people"
              icon="identification-card"
            />
            <Copy>Site · {data.site ?? "Company-wide"}</Copy>
            <Copy>Mobile · {person?.phone ?? "Not set"}</Copy>
          </Panel>
          {person ? (
            <Panel title="Guardian / emergency contact">
              {canAdd ? (
                <>
                  <Field
                    label="Guardian name"
                    maxLength={120}
                    value={name}
                    onChangeText={(value) => {
                      action.resetFeedback();
                      setName(value);
                    }}
                    error={checked && !validName ? "Enter a guardian name." : undefined}
                  />
                  <Field
                    label="Guardian mobile"
                    keyboardType="number-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={(value) => {
                      action.resetFeedback();
                      setPhone(value);
                    }}
                    error={checked && !validPhone ? "Enter a 10-digit mobile number." : undefined}
                  />
                  <Copy>After saving, ask your Site Manager to change these details.</Copy>
                  <Button
                    title={action.busy ? "Saving…" : "Save guardian details"}
                    busy={action.busy}
                    onPress={() => {
                      setChecked(true);
                      if (!validName || !validPhone) return;
                      action.run(async () => {
                        await queryRpc("save_profile_guardian", {
                          p_grant: grant,
                          p_person: person.id,
                          p_name: name.trim(),
                          p_phone: phone.trim(),
                        });
                        await query.refetch();
                        return "Guardian details saved.";
                      });
                    }}
                  />
                </>
              ) : (
                <>
                  <Copy>{person.guardianName ?? "Guardian name not set"}</Copy>
                  <Copy>{person.guardianPhone ?? "Guardian mobile not set"}</Copy>
                </>
              )}
              {action.error ? <Copy error>{action.error}</Copy> : null}
              {action.message ? <Copy announce>{action.message}</Copy> : null}
            </Panel>
          ) : null}
          <Panel title="Money I’ve received">
            {data.money.length === 0 ? (
              <EmptyState category="khata" title="No payments received yet" />
            ) : null}
            {data.money.map((row) => (
              <RecordRow
                key={row.id}
                title={row.kind.toLowerCase().replaceAll("_", " ")}
                subtitle={row.date}
                amount={rupees(row.amountPaise)}
                status={row.state}
                category="khata"
              />
            ))}
          </Panel>
        </>
      ) : null}
    </Screen>
  );
}
