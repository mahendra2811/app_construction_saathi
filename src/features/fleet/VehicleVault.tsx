import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { useState } from "react";
import { Linking } from "react-native";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, RecordRow } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import { Choices, dateError, option } from "@/src/ui/workflowFields";
import { documentTypes } from "./VehicleFormFields";

type Base = { id: string; title: string; kind: string };
type VaultDocument = Base & { expiresOn: string | null; notes: string | null; path: string | null };
type Reminder = Base & {
  dueOn: string;
  recurrence: string;
  leadDays: number;
  active: boolean;
  documentId: string | null;
};
type Draft = { mode: "document"; record: VaultDocument } | { mode: "reminder"; record: Reminder };
type Vault = { documents: VaultDocument[]; reminders: Reminder[] };
type Due = Base & { dueOn: string; daysUntilDue: number; registration: string };

const mimes = ["application/pdf", "image/jpeg", "image/png"];
const reminderKinds = [
  option("EXPIRY", "Document expiry"),
  option("EMI", "EMI"),
  option("CUSTOM", "Custom"),
];
const cycleChoices = [
  option("ONCE", "One time"),
  option("MONTHLY", "Monthly"),
  option("YEARLY", "Yearly"),
];

export function VehicleVault({
  account,
  grant,
  vehicle,
  registration,
  onBack,
}: {
  account: string;
  grant: string;
  vehicle: string;
  registration: string;
  onBack: () => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [draft, setDraft] = useState<Draft>();
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [checked, setChecked] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const key = ["vehicle-vault", account, grant, vehicle];
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) =>
      queryRpc<Vault>("vehicle_vault", { p_grant: grant, p_vehicle: vehicle }, signal),
  });

  function open(next?: Draft) {
    if (file?.uri) {
      try {
        const picked = new File(file.uri);
        if (picked.exists) picked.delete();
      } catch {
        /* Cache can be evicted. */
      }
    }
    setDirty(false);
    setDraft(next);
    setFile(undefined);
    setChecked(false);
    setConfirm(false);
    action.resetFeedback();
  }

  async function refresh() {
    await Promise.all([
      cache.invalidateQueries({ queryKey: key }),
      cache.invalidateQueries({ queryKey: ["fleet-reminders", account] }),
    ]);
  }

  const feedback = (
    <>
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {action.busy ? <Loading /> : null}
    </>
  );
  if (draft) {
    const { record } = draft;
    const titleIssue = !record.title.trim() ? "Enter a title." : undefined;
    const date = draft.mode === "document" ? draft.record.expiresOn : draft.record.dueOn;
    const dateIssue = date || draft.mode === "reminder" ? dateError(date ?? undefined) : undefined;
    const leadIssue =
      draft.mode === "reminder" &&
      (!Number.isInteger(draft.record.leadDays) ||
        draft.record.leadDays < 0 ||
        draft.record.leadDays > 365)
        ? "Enter a whole number from 0 to 365."
        : undefined;
    const setDocument = (change: Partial<VaultDocument>) => {
      if (draft.mode === "document") {
        setDirty(true);
        action.resetFeedback();
        setDraft({ ...draft, record: { ...draft.record, ...change } });
      }
    };
    const setReminder = (change: Partial<Reminder>) => {
      if (draft.mode === "reminder") {
        setDirty(true);
        action.resetFeedback();
        setDraft({ ...draft, record: { ...draft.record, ...change } });
      }
    };
    const store = workspaceStorage(grant, "vehicle-documents");
    const saveAction = (
      <Button
        title={uploading ? "Uploading attachment…" : action.busy ? "Saving…" : "Save"}
        busy={action.busy}
        onPress={() => {
          setChecked(true);
          if (titleIssue || dateIssue || leadIssue) return;
          action.run(async () => {
            const path = await queryRpc<string>("save_vehicle_vault", {
              p_grant: grant,
              p_vehicle: vehicle,
              p_id: record.id,
              p_action: draft.mode,
              p_data: record,
            });
            if (draft.mode === "document" && file) {
              const picked = new File(file.uri);
              if (!picked.exists)
                throw new Error("Document details were saved. Choose the attachment again.");
              setUploading(true);
              try {
                const upload = await store.upload(path, await picked.arrayBuffer(), {
                  contentType: file.mimeType,
                  upsert: true,
                });
                if (upload.error)
                  throw new Error("Document details were saved. Retry the attachment upload.");
              } finally {
                setUploading(false);
              }
            }
            await refresh();
            open();
          });
        }}
      />
    );
    return (
      <Screen
        title={draft.mode === "document" ? "Vehicle document" : "Vehicle reminder"}
        parent={"Fleet / " + registration}
        appearance="form"
        unsaved={dirty}
        navigationDisabled={action.busy}
        pending={uploading ? "Uploading attachment" : undefined}
        onBack={() => open()}
        footer={saveAction}
      >
        <Panel category="fleet">
          <Field
            label="Title"
            value={record.title}
            maxLength={120}
            error={checked ? titleIssue : undefined}
            onChangeText={(title) =>
              draft.mode === "document" ? setDocument({ title }) : setReminder({ title })
            }
          />
          {draft.mode === "document" ? (
            <>
              <Choices
                title="Document type"
                value={record.kind}
                items={Object.entries({ ...documentTypes, OTHER: "Other" }).map(([id, label]) =>
                  option(id, label),
                )}
                onChange={(kind) => setDocument({ kind })}
              />
              <Field
                label="Expiry date (optional, YYYY-MM-DD)"
                maxLength={10}
                value={draft.record.expiresOn ?? ""}
                error={checked ? dateIssue : undefined}
                onChangeText={(expiresOn) => setDocument({ expiresOn })}
              />
              <Field
                label="Notes (optional)"
                value={draft.record.notes ?? ""}
                maxLength={500}
                onChangeText={(notes) => setDocument({ notes })}
              />
              <Button
                title={
                  file?.name ?? (draft.record.path ? "Replace attachment" : "Attach PDF or image")
                }
                variant="secondary"
                disabled={action.busy}
                onPress={() =>
                  action.run(async () => {
                    const selection = await DocumentPicker.getDocumentAsync({
                      type: mimes,
                      copyToCacheDirectory: true,
                    });
                    if (selection.canceled) return;
                    const picked = selection.assets[0]!;
                    if (!picked.mimeType || !mimes.includes(picked.mimeType))
                      throw new Error("Choose a PDF, JPEG or PNG.");
                    if ((picked.size ?? new File(picked.uri).size) > 5242880)
                      throw new Error("Choose a file up to 5 MB.");
                    if (file) {
                      const oldFile = new File(file.uri);
                      if (oldFile.exists) oldFile.delete();
                    }
                    setDirty(true);
                    setFile(picked);
                  })
                }
              />
              {draft.record.path ? (
                <Button
                  title="Open attachment"
                  variant="secondary"
                  disabled={action.busy}
                  onPress={() =>
                    action.run(async () => {
                      const response = await store.createSignedUrl(draft.record.path!, 60);
                      if (response.error) throw response.error;
                      await Linking.openURL(response.data.signedUrl);
                    })
                  }
                />
              ) : null}
            </>
          ) : (
            <>
              <Choices
                title="Reminder type"
                value={record.kind}
                items={reminderKinds}
                onChange={(kind) => setReminder({ kind })}
              />
              <Field
                label="Due date (YYYY-MM-DD)"
                maxLength={10}
                value={draft.record.dueOn}
                error={checked ? dateIssue : undefined}
                onChangeText={(dueOn) => setReminder({ dueOn })}
              />
              <Choices
                title="Repeat"
                value={draft.record.recurrence}
                items={cycleChoices}
                onChange={(recurrence) => setReminder({ recurrence })}
              />
              <Field
                label="Days before due date"
                keyboardType="number-pad"
                maxLength={3}
                value={Number.isNaN(draft.record.leadDays) ? "" : String(draft.record.leadDays)}
                error={checked ? leadIssue : undefined}
                onChangeText={(value) =>
                  setReminder({ leadDays: /^\d+$/.test(value) ? Number(value) : NaN })
                }
              />
              {query.data?.documents.length ? (
                <Choices
                  title="Linked document (optional)"
                  value={draft.record.documentId ?? ""}
                  items={[
                    option("", "None"),
                    ...query.data.documents.map((item) => option(item.id, item.title)),
                  ]}
                  onChange={(documentId) => setReminder({ documentId })}
                />
              ) : null}
              <Button
                title={draft.record.active ? "Reminder enabled" : "Reminder paused"}
                variant="secondary"
                onPress={() =>
                  setReminder({ active: draft.mode === "reminder" && !draft.record.active })
                }
              />
            </>
          )}
          {feedback}
          {(draft.mode === "document" ? query.data?.documents : query.data?.reminders)?.some(
            (item) => item.id === record.id,
          ) ? (
            <Button
              title={confirm ? "Confirm removal" : "Remove"}
              variant="danger"
              disabled={action.busy}
              onPress={() => {
                if (!confirm) {
                  setConfirm(true);
                  return;
                }
                action.run(async () => {
                  if (draft.mode === "document" && draft.record.path) {
                    const removed = await store.remove([draft.record.path]);
                    if (removed.error) throw removed.error;
                  }
                  await queryRpc("save_vehicle_vault", {
                    p_grant: grant,
                    p_vehicle: vehicle,
                    p_id: record.id,
                    p_action: "delete_" + draft.mode,
                  });
                  await refresh();
                  open();
                });
              }}
            />
          ) : null}
        </Panel>
      </Screen>
    );
  }

  return (
    <Screen
      title="Documents and reminders"
      parent={"Fleet / " + registration}
      onBack={onBack}
      refresh={queryRefresh(query)}
    >
      {query.isPending ? <Loading /> : null}
      {query.error ? <Copy error>{query.error.message}</Copy> : null}
      <Panel title="Vehicle documents">
        <Button
          title="Add document"
          icon="plus"
          onPress={() =>
            open({
              mode: "document",
              record: {
                id: Crypto.randomUUID(),
                kind: "INSURANCE",
                title: "",
                expiresOn: null,
                notes: null,
                path: null,
              },
            })
          }
        />
        {query.data?.documents.length === 0 ? (
          <EmptyState category="fleet" title="No documents yet" />
        ) : null}
        {query.data?.documents.map((item) => (
          <RecordRow
            key={item.id}
            title={item.title}
            category="fleet"
            icon="file-text"
            subtitle={item.expiresOn ? "Expires " + item.expiresOn : undefined}
            onPress={() => open({ mode: "document", record: item })}
          />
        ))}
      </Panel>
      <Panel title="Reminders">
        <Button
          title="Add reminder"
          icon="plus"
          onPress={() =>
            open({
              mode: "reminder",
              record: {
                id: Crypto.randomUUID(),
                kind: "EXPIRY",
                title: "",
                dueOn: "",
                recurrence: "ONCE",
                leadDays: 7,
                active: true,
                documentId: null,
              },
            })
          }
        />
        {query.data?.reminders.length === 0 ? (
          <EmptyState category="fleet" title="No reminders yet" />
        ) : null}
        {query.data?.reminders.map((item) => (
          <RecordRow
            key={item.id}
            title={item.title}
            category="fleet"
            icon="bell"
            subtitle={item.dueOn}
            status={item.active ? "Active" : "Paused"}
            onPress={() => open({ mode: "reminder", record: item })}
          />
        ))}
      </Panel>
    </Screen>
  );
}

export function FleetReminders({
  account,
  grant,
  site,
  onBack,
}: {
  account: string;
  grant: string;
  site?: string | null;
  onBack: () => void;
}) {
  const cache = useQueryClient();
  const [horizon, setHorizon] = useState("all");
  const query = useQuery({
    queryKey: ["fleet-reminders", account, grant, site],
    queryFn: async ({ signal }) => {
      const result = await queryRpc<Due[]>(
        "fleet_due_reminders",
        { p_grant: grant, p_site: site ?? null },
        signal,
      );
      void cache.invalidateQueries({ queryKey: ["notices", account] });
      void cache.invalidateQueries({ queryKey: ["home", account] });
      return result;
    },
  });
  const visible = (query.data ?? []).filter(
    (item) =>
      horizon === "all" ||
      (horizon === "late" ? item.daysUntilDue < 0 : item.daysUntilDue <= Number(horizon)),
  );
  return (
    <Screen title="Fleet reminders" parent="Fleet" onBack={onBack} refresh={queryRefresh(query)}>
      <Choices
        title="When"
        items={[
          option("all", "Everything"),
          option("late", "Late only"),
          option("7", "Next 7 days"),
          option("30", "Next 30 days"),
          option("90", "Next 90 days"),
        ]}
        value={horizon}
        onChange={setHorizon}
      />
      <Panel title="Upcoming and overdue">
        {query.isPending ? <Loading /> : null}
        {query.error ? <Copy error>{query.error.message}</Copy> : null}
        {!query.isPending && !query.error && !visible.length ? (
          <EmptyState
            category="fleet"
            title={horizon === "late" ? "No overdue reminders" : "No reminders in this period"}
          />
        ) : null}
        {visible.map((item) => (
          <RecordRow
            key={item.id}
            title={item.title}
            subtitle={item.registration + " · " + item.dueOn}
            category="fleet"
            icon="clock"
            status={item.daysUntilDue < 0 ? "Overdue" : "Upcoming"}
          />
        ))}
      </Panel>
    </Screen>
  );
}
