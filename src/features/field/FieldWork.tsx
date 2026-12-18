import { queryRefresh } from "@/src/ui/queryRefresh";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import type { File } from "expo-file-system";
import { chooseEvidencePhoto, removeCachedPhoto, uploadEvidencePhoto } from "@/src/infra/evidence";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { TextInput } from "react-native";
import { EvidencePhoto } from "@/src/ui/EvidencePhoto";
import { PhotoAttachment } from "@/src/ui/PhotoAttachment";
import { clearDrafts, readDraft, saveDraft } from "@/src/infra/drafts";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, RecordRow, SectionLink } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import {
  BusinessDate,
  Choices,
  HistoryPeriod,
  businessDateError,
  type HistoryRange,
} from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";

export type FieldKind = "progress" | "damage" | "complaint" | "materials";
type RecordKind = Exclude<FieldKind, "materials">;
type Site = { id: string; name: string };
type Material = { id: string; name: string; unit: string };
type Bootstrap = {
  sites: Site[];
  transferSites: Site[];
  materials: Material[];
  businessDate?: string;
  backdateDays?: number | null;
  photosEnabled?: boolean;
};
type Entry = {
  id: string;
  number: number;
  own: boolean;
  text: string;
  business_date: string;
  siteName: string | null;
  status: string;
  severity: string | null;
  target: string | null;
  resolution_note: string | null;
  created_at: string;
  photos: string[];
};
type Draft = {
  id: string;
  text: string;
  date: string;
  site: string | null;
  severity: string;
  target: string;
  photos?: Record<string, string>;
  vehicle?: string;
};
type Movement = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  kind: string;
  business_date: string;
  created_at: string;
};
type MaterialPage = {
  rows: Movement[];
  incoming: (Material & { quantity: number })[];
  balances: (Material & { quantity: number })[];
};

const titles: Record<FieldKind, string> = {
  progress: "Site progress",
  damage: "Damage reports",
  complaint: "Complaints",
  materials: "Materials",
};
const siteDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const businessDate = () => siteDate.format(new Date());
const dateLabel = (value: string) => value.split("-").reverse().join("/");
export function FieldWork({ kind, ...props }: Props & { kind: FieldKind }) {
  if (kind === "materials") return <Materials {...props} />;
  return <FieldRecords {...props} kind={kind} />;
}

type Props = {
  account: string;
  workspace: Workspace;
  onBack: () => void;
  onNavigate?: (kind: FieldKind) => void;
  initialRecord?: boolean;
};

function useBootstrap(props: Props, site: string | null) {
  return useQuery({
    queryKey: ["field-bootstrap", props.account, props.workspace.grant_id, site],
    queryFn: ({ signal }) =>
      queryRpc<Bootstrap>(
        "field_bootstrap",
        { p_grant: props.workspace.grant_id, p_site: site },
        signal,
      ),
  });
}

function FieldRecords({ kind, ...props }: Props & { kind: RecordKind }) {
  const { workspace, account, onBack } = props;
  const grant = workspace.grant_id;
  const cache = useQueryClient();
  const action = useAction();
  const [checked, setChecked] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [draftLoadError, setDraftLoadError] = useState("");
  const [progressHistory, setProgressHistory] = useState(false);
  const [active, setActive] = useState<Entry>();
  const [number, setNumber] = useState("");
  const [filter, setFilter] = useState<number>();
  const [range, setRange] = useState<HistoryRange>();
  const [note, setNote] = useState("");
  const [confirmation, setConfirmation] = useState<"RESOLVED" | "WITHDRAWN">();
  const [viewPhoto, setViewPhoto] = useState<string>();
  const [attachments, setAttachments] = useState<Record<string, File>>({});
  const attachmentFiles = useRef(attachments);
  useEffect(() => {
    attachmentFiles.current = attachments;
  }, [attachments]);
  useEffect(
    () => () => {
      for (const file of Object.values(attachmentFiles.current)) removeCachedPhoto(file);
    },
    [],
  );
  const [savedRecord, setSavedRecord] = useState(false);
  const savedPhotoPaths = useRef<Record<string, string> | null>(null);
  const uploadedSlots = useRef(new Set<string>());
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const description = useRef<ComponentRef<typeof TextInput>>(null);
  const bootstrap = useBootstrap(props, workspace.site_id);
  const queryKey = ["field-history", account, grant, kind, filter, range?.from, range?.to];
  const history = useInfiniteQuery({
    queryKey,
    initialPageParam: null as { date: string; id: string } | null,
    queryFn: ({ pageParam, signal }) =>
      queryRpc<Entry[]>(
        "field_history_period",
        {
          p_grant: grant,
          p_kind: kind,
          p_before: pageParam?.date ?? null,
          p_before_id: pageParam?.id ?? null,
          p_number: filter ?? null,
          p_from: range?.from ?? null,
          p_to: range?.to ?? null,
        },
        signal,
      ),
    getNextPageParam: (page) => {
      const last = page.at(-1);
      return page.length === 30 && last ? { date: last.created_at, id: last.id } : undefined;
    },
  });
  const vehicleDamage = kind === "damage" && workspace.role === "driver";
  const vehicles = useQuery({
    queryKey: ["fleet", account, grant, undefined],
    enabled: vehicleDamage,
    queryFn: ({ signal }) =>
      queryRpc<{ vehicles: { id: string; registration: string; driver_grant: string }[] }>(
        "fleet_snapshot",
        { p_grant: grant, p_site: workspace.site_id },
        signal,
      ),
  });
  const canCreate = !(kind === "complaint" && workspace.role === "owner");

  const showInitialRecord = useRef(props.initialRecord && canCreate);
  const activeSite =
    workspace.site_id ??
    (bootstrap.data?.sites.length === 1 ? (bootstrap.data.sites[0]?.id ?? null) : null);
  const initialDate = bootstrap.data?.businessDate;
  const assignedVehicle = vehicles.data?.vehicles.find((item) => item.driver_grant === grant)?.id;
  const emptyDraft = useCallback(
    (): Draft => ({
      id: Crypto.randomUUID(),
      text: "",
      date: initialDate ?? businessDate(),
      site: activeSite,
      severity: "MEDIUM",
      vehicle: assignedVehicle,
      target: workspace.role === "site_manager" || !workspace.site_id ? "OWNER" : "SITE_MANAGER",
    }),
    [activeSite, assignedVehicle, initialDate, workspace.role, workspace.site_id],
  );

  useEffect(() => {
    if (!showInitialRecord.current || !initialDate) return;
    let active = true;
    void readDraft<Draft>(account, grant, kind)
      .then(async (saved) => {
        if (!active) return;
        showInitialRecord.current = false;
        setDraft((current) => current ?? saved ?? emptyDraft());
      })
      .catch((reason: unknown) => {
        if (!active) return;
        showInitialRecord.current = false;
        setDraftLoadError(
          reason instanceof Error
            ? reason.message
            : "Could not load the saved draft. Reopen the form to retry.",
        );
      });
    return () => {
      active = false;
    };
  }, [account, emptyDraft, grant, initialDate, kind]);

  const category = kind === "progress" ? "progress" : "complaints";
  const feedback = (
    <>
      {draftLoadError ? <Copy error>{draftLoadError}</Copy> : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      {action.busy ? <Loading /> : null}
    </>
  );
  function clearAttachments() {
    for (const file of Object.values(attachments)) removeCachedPhoto(file);
    setAttachments({});
  }
  if (draft) {
    const update = (next: Partial<Draft>) => {
      if (savedRecord || action.busy) return;
      setDirty(true);
      action.resetFeedback();
      setDraft({ ...draft, ...next });
    };
    const datePolicy = bootstrap.data?.businessDate
      ? { today: bootstrap.data.businessDate, window: bootstrap.data.backdateDays }
      : undefined;
    const dateIssue =
      kind === "complaint" ? undefined : businessDateError(draft.date, workspace.role, datePolicy);
    const textIssue = !draft.text.trim() ? "Enter a description." : undefined;
    const scopeIssue =
      vehicleDamage && !draft.vehicle
        ? "Choose an assigned vehicle."
        : !vehicleDamage && !draft.site && (kind !== "complaint" || draft.target === "SITE_MANAGER")
          ? "Choose a site."
          : undefined;
    const saveAction = (
      <Button
        title={
          uploading
            ? "Uploading photos…"
            : action.busy
              ? "Submitting…"
              : savedRecord
                ? "Retry"
                : "Submit"
        }
        busy={action.busy}
        onPress={() => {
          setChecked(true);
          if (dateIssue || textIssue || scopeIssue) {
            if (textIssue && !dateIssue && !scopeIssue) description.current?.focus();
            return;
          }
          action.run(async () => {
            const scoped = {
              p_grant: grant,
              p_id: draft.id,
              p_date: draft.date,
              p_text: draft.text.trim(),
              p_severity: kind === "damage" ? draft.severity : null,
              p_slots: Object.keys(attachments),
            };
            const photos =
              savedPhotoPaths.current ??
              (
                await queryRpc<{ photos: Record<string, string> }>(
                  vehicleDamage ? "report_vehicle_damage" : "save_field_record",
                  vehicleDamage
                    ? { ...scoped, p_vehicle: draft.vehicle }
                    : {
                        ...scoped,
                        p_kind: kind,
                        p_site: draft.site,
                        p_target: kind === "complaint" ? draft.target : null,
                      },
                )
              ).photos;
            savedPhotoPaths.current = photos;
            setSavedRecord(true);
            if (Object.keys(attachments).length) {
              setUploading(true);
              try {
                for (const [slot, attachment] of Object.entries(attachments)) {
                  if (uploadedSlots.current.has(slot)) continue;
                  const path = photos[slot];
                  if (!path) throw new Error("The photo slot is no longer available.");
                  await uploadEvidencePhoto(grant, path, attachment);
                  uploadedSlots.current.add(slot);
                }
              } catch {
                throw new Error(
                  "The record was saved. Retry photo upload before leaving this form.",
                );
              } finally {
                setUploading(false);
              }
            }
            try {
              await clearDrafts(account, grant, kind);
            } catch {
              return "The record was submitted, but the saved draft could not be cleared. Tap Retry to finish.";
            }
            setDirty(false);
            clearAttachments();
            savedPhotoPaths.current = null;
            uploadedSlots.current.clear();
            setSavedRecord(false);
            setDraft(undefined);
            setChecked(false);
            await Promise.all([
              cache.invalidateQueries({ queryKey: ["field-history", account] }),
              cache.invalidateQueries({ queryKey: ["home", account] }),
            ]);
            return "Record saved.";
          });
        }}
      />
    );
    return (
      <Screen
        title={
          kind === "progress"
            ? "Record progress"
            : kind === "damage"
              ? "Report damage"
              : "Submit complaint"
        }
        parent={titles[kind]}
        appearance="form"
        navigationDisabled={action.busy}
        pending={uploading ? "Uploading record photos" : undefined}
        unsaved={dirty}
        onBack={() => {
          if (!action.busy) {
            setDirty(false);
            clearAttachments();
            savedPhotoPaths.current = null;
            uploadedSlots.current.clear();
            if (savedRecord) void cache.invalidateQueries({ queryKey: ["field-history", account] });
            setSavedRecord(false);
            setChecked(false);
            action.resetFeedback();
            setDraft(undefined);
          }
        }}
        footer={saveAction}
      >
        <Panel category={category}>
          {kind === "complaint" ? (
            <>
              <Copy>Send to</Copy>
              <Button
                title="Owner only"
                variant={draft.target === "OWNER" ? "primary" : "secondary"}
                onPress={() => update({ target: "OWNER" })}
              />
              {workspace.role !== "site_manager" &&
              (workspace.site_id || Boolean(bootstrap.data?.sites.length)) ? (
                <Button
                  title="Site Manager"
                  variant={draft.target === "SITE_MANAGER" ? "primary" : "secondary"}
                  onPress={() => update({ target: "SITE_MANAGER" })}
                />
              ) : null}
            </>
          ) : null}
          {workspace.site_name ? (
            <Copy>{workspace.site_name}</Copy>
          ) : (
            bootstrap.data?.sites.map((site) => (
              <Button
                key={site.id}
                title={site.name}
                variant={draft.site === site.id ? "primary" : "secondary"}
                onPress={() => update({ site: site.id })}
              />
            ))
          )}
          {vehicleDamage ? (
            <>
              <Copy>Assigned vehicle</Copy>
              {vehicles.isPending ? <Loading /> : null}
              {vehicles.error ? <Copy error>{vehicles.error.message}</Copy> : null}
              {vehicles.data?.vehicles
                .filter((item) => item.driver_grant === grant)
                .map((item) => (
                  <Button
                    key={item.id}
                    title={item.registration}
                    variant={draft.vehicle === item.id ? "primary" : "secondary"}
                    onPress={() => update({ vehicle: item.id })}
                  />
                ))}
              {vehicles.data &&
              !vehicles.data.vehicles.some((item) => item.driver_grant === grant) ? (
                <Copy>Ask your manager to assign a vehicle.</Copy>
              ) : null}
            </>
          ) : null}
          {kind === "damage" ? (
            <>
              <Copy>Severity</Copy>
              {["LOW", "MEDIUM", "HIGH"].map((item) => (
                <Button
                  key={item}
                  title={item.toLowerCase()}
                  variant={draft.severity === item ? "primary" : "secondary"}
                  onPress={() => update({ severity: item })}
                />
              ))}
            </>
          ) : null}
          {checked && scopeIssue ? <Copy error>{scopeIssue}</Copy> : null}
          {kind !== "complaint" ? (
            <BusinessDate
              value={draft.date}
              today={datePolicy?.today}
              window={datePolicy?.window}
              onChange={(date) => update({ date })}
              error={checked ? dateIssue : undefined}
            />
          ) : null}
          <Field
            label={kind === "progress" ? "What work was completed?" : "Describe the issue"}
            multiline
            ref={description}
            editable={!savedRecord && !action.busy}
            value={draft.text}
            maxLength={4000}
            onChangeText={(text) => update({ text })}
            error={checked ? textIssue : undefined}
          />
          {bootstrap.data?.photosEnabled || Object.keys(attachments).length ? (
            <>
              <Copy>Photos are uploaded when you submit.</Copy>
              {(kind === "progress"
                ? [
                    ["site", "Site photo"],
                    ["bill", "Bill photo"],
                  ]
                : [["evidence", "Evidence photo"]]
              ).map(([slot, label]) => {
                if (!slot || !label) return null;
                return (
                  <PhotoAttachment
                    key={slot}
                    label={label}
                    photo={attachments[slot]}
                    disabled={action.busy}
                    readOnly={savedRecord}
                    onPick={(source) =>
                      action.run(async () => {
                        const photo = await chooseEvidencePhoto(source);
                        if (!photo) return;
                        removeCachedPhoto(attachments[slot]);
                        setDirty(true);
                        setAttachments((current) => ({ ...current, [slot]: photo }));
                        return "Photo selected.";
                      })
                    }
                    onRemove={() => {
                      removeCachedPhoto(attachments[slot]);
                      setAttachments((current) => {
                        const next = { ...current };
                        delete next[slot];
                        return next;
                      });
                    }}
                  />
                );
              })}
            </>
          ) : null}
          {Object.keys(attachments).length && !savedRecord ? (
            <Copy>Remove the photos to save a draft, or submit to upload them.</Copy>
          ) : null}
          {feedback}
          <Button
            title="Save draft"
            variant="secondary"
            disabled={action.busy || savedRecord || Object.keys(attachments).length > 0}
            onPress={() =>
              action.run(async () => {
                await saveDraft(account, grant, kind, draft);
                setDirty(false);
                setDraft(undefined);
                setChecked(false);
                return "Draft saved. Reopen this form to continue.";
              })
            }
          />
        </Panel>
      </Screen>
    );
  }

  if (active)
    return (
      <Screen
        title={`${titles[kind]} · #${active.number}`}
        parent={titles[kind]}
        onBack={() => {
          setActive(undefined);
          setConfirmation(undefined);
          setViewPhoto(undefined);
          setNote("");
          setChecked(false);
          action.resetFeedback();
        }}
      >
        <Panel category={category}>
          <RecordRow
            title={active.siteName ?? workspace.company_name}
            subtitle={dateLabel(active.business_date)}
            category={category}
            status={active.status}
          />
          {active.severity ? <Copy>Severity {active.severity.toLowerCase()}</Copy> : null}
          {active.target ? (
            <Copy>{active.target === "OWNER" ? "Owner only" : "Site Manager"}</Copy>
          ) : null}
          <Copy>{active.text}</Copy>
          {active.resolution_note ? <Copy>{active.resolution_note}</Copy> : null}
          {active.photos.map((path, index) => (
            <Button
              key={path}
              title={`View photo ${index + 1}`}
              variant="secondary"
              onPress={() =>
                action.run(async () => {
                  setViewPhoto(undefined);
                  const { data, error } = await workspaceStorage(grant).createSignedUrl(path, 30);
                  if (error || !data) throw new Error("This photo is unavailable.");
                  setViewPhoto(data.signedUrl);
                })
              }
            />
          ))}
          {viewPhoto ? (
            <EvidencePhoto key={viewPhoto} uri={viewPhoto} label="Record photo" />
          ) : null}
          {active.status === "OPEN" &&
          kind !== "progress" &&
          !active.own &&
          ["owner", "site_manager"].includes(workspace.role) ? (
            <Button
              title="Resolve"
              onPress={() => {
                setChecked(false);
                action.resetFeedback();
                setConfirmation("RESOLVED");
              }}
            />
          ) : null}
          {active.status === "OPEN" && kind === "complaint" && active.own ? (
            <Button
              title="Withdraw"
              variant="danger"
              onPress={() => setConfirmation("WITHDRAWN")}
            />
          ) : null}
          {confirmation && confirmation === "RESOLVED" && kind === "damage" ? (
            <Field
              label="Resolution note"
              value={note}
              error={checked && !note.trim() ? "Describe how the damage was resolved." : undefined}
              onChangeText={(value) => {
                action.resetFeedback();
                setNote(value);
              }}
            />
          ) : null}
          {confirmation ? (
            <Button
              title={confirmation === "RESOLVED" ? "Confirm resolution" : "Confirm withdrawal"}
              variant="danger"
              disabled={action.busy}
              onPress={() => {
                setChecked(true);
                if (confirmation === "RESOLVED" && kind === "damage" && !note.trim()) return;
                action.run(async () => {
                  await queryRpc("field_decision", {
                    p_grant: grant,
                    p_id: active.id,
                    p_status: confirmation,
                    p_note: note.trim() || null,
                  });
                  setActive(undefined);
                  setConfirmation(undefined);
                  await Promise.all([
                    cache.invalidateQueries({ queryKey: ["field-history", account] }),
                    cache.invalidateQueries({ queryKey: ["home", account] }),
                  ]);
                  setChecked(false);
                  return "Decision recorded.";
                });
              }}
            />
          ) : null}
          {feedback}
        </Panel>
      </Screen>
    );

  function startRecord() {
    action.run(async () => {
      setDraftLoadError("");
      setChecked(false);
      const saved = await readDraft<Draft>(account, grant, kind);
      setDraft(saved ?? emptyDraft());
    });
  }

  if (kind === "progress" && !progressHistory)
    return (
      <Screen
        title={titles[kind]}
        eyebrow={workspace.site_name ?? workspace.company_name}
        onBack={onBack}
      >
        {feedback}
        <Panel>
          <SectionLink
            title="Record progress"
            category="progress"
            icon="plus"
            disabled={action.busy}
            onPress={startRecord}
          />
          <SectionLink
            title="Progress history"
            category="progress"
            icon="clock"
            onPress={() => setProgressHistory(true)}
          />
          {props.onNavigate ? (
            <>
              <SectionLink
                title="Materials"
                category="materials"
                onPress={() => props.onNavigate?.("materials")}
              />
              <SectionLink
                title="Damage reports"
                category="complaints"
                onPress={() => props.onNavigate?.("damage")}
              />
            </>
          ) : null}
        </Panel>
      </Screen>
    );

  const rows = history.data?.pages.flat() ?? [];
  return (
    <Screen
      title={kind === "progress" ? "Progress history" : titles[kind]}
      eyebrow={workspace.site_name ?? workspace.company_name}
      parent={kind === "progress" ? "Site progress" : undefined}
      refresh={queryRefresh(history)}
      list={{
        data: rows,
        renderItem: (entry) => (
          <Panel>
            <RecordRow
              title={entry.text}
              subtitle={`#${entry.number} · ${dateLabel(entry.business_date)}`}
              category={category}
              status={entry.status}
              onPress={() => setActive(entry)}
            />
          </Panel>
        ),
        footer: history.hasNextPage ? (
          <Button
            title={history.isFetchingNextPage ? "Loading more…" : "Load more"}
            variant="secondary"
            busy={history.isFetchingNextPage}
            disabled={history.isFetching && !history.isFetchingNextPage}
            onPress={() => {
              void history.fetchNextPage();
            }}
          />
        ) : rows.length ? (
          <Copy>End of history</Copy>
        ) : undefined,
      }}
      onBack={kind === "progress" ? () => setProgressHistory(false) : onBack}
    >
      {kind !== "progress" && canCreate ? (
        <SectionLink
          category={category}
          icon="plus"
          title={kind === "damage" ? "Report damage" : "New complaint"}
          disabled={action.busy}
          onPress={startRecord}
        />
      ) : null}
      {kind === "complaint" && workspace.role === "owner" ? (
        <>
          <Field
            label="Complaint number"
            keyboardType="number-pad"
            value={number}
            onChangeText={setNumber}
            error={
              checked && number && (!/^\d{1,12}$/.test(number) || Number(number) < 1)
                ? "Enter a valid complaint number."
                : undefined
            }
          />
          <Button
            title="Find complaint"
            variant="secondary"
            onPress={() => {
              setChecked(true);
              if (!number || (/^\d{1,12}$/.test(number) && Number(number) > 0))
                setFilter(number ? Number(number) : undefined);
            }}
          />
        </>
      ) : null}
      <HistoryPeriod range={range} onChange={setRange} today={bootstrap.data?.businessDate} />
      {filter || range ? (
        <Button
          title="Clear filters"
          variant="secondary"
          onPress={() => {
            setRange(undefined);
            setFilter(undefined);
            setNumber("");
          }}
        />
      ) : null}
      {feedback}
      <Panel title="History">
        {history.isPaused && !history.data ? (
          <Copy>Reconnect to load records.</Copy>
        ) : history.isPending ? (
          <Loading label="Loading history" skeleton />
        ) : history.error ? (
          <Copy error>{history.error.message}</Copy>
        ) : !rows.length ? (
          <EmptyState
            category={category}
            title={filter || range ? "No records match these filters" : "No records yet"}
          />
        ) : null}
      </Panel>
    </Screen>
  );
}

function Materials(props: Props) {
  const { workspace, account, onBack } = props;
  const grant = workspace.grant_id;
  const action = useAction();
  const [checked, setChecked] = useState(false);
  const cache = useQueryClient();
  const [selectedSite, setSite] = useState<string>();
  const [view, setView] = useState<"types" | "entry" | "history">();
  const [range, setRange] = useState<HistoryRange>();
  const [kind, setKind] = useState<"IN" | "CONSUME" | "DISPATCH" | "RECEIVE">();
  const [selectedMaterial, setMaterial] = useState<Material>();
  const [counterpart, setCounterpart] = useState<string>();
  const [dispatch, setDispatch] = useState<string>();
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState(businessDate);
  const [remark, setRemark] = useState("");
  const [operation, setOperation] = useState("");
  const allSites = useBootstrap(props, workspace.site_id);
  const site =
    workspace.site_id ??
    selectedSite ??
    (allSites.data?.sites.length === 1 ? allSites.data.sites[0]?.id : undefined);
  const available = useBootstrap(props, site ?? null);
  const key = ["material-history", account, grant, site, range?.from, range?.to];
  const history = useInfiniteQuery({
    queryKey: key,
    enabled: Boolean(site),
    initialPageParam: null as { date: string; id: string } | null,
    queryFn: ({ signal, pageParam }) =>
      queryRpc<MaterialPage>(
        "material_history_period",
        {
          p_grant: grant,
          p_site: site,
          p_before: pageParam?.date ?? null,
          p_before_id: pageParam?.id ?? null,
          p_from: range?.from ?? null,
          p_to: range?.to ?? null,
        },
        signal,
      ),
    getNextPageParam: (page) => {
      const last = page.rows.at(-1);
      return page.rows.length === 30 && last ? { date: last.created_at, id: last.id } : undefined;
    },
  });
  const page = history.data?.pages[0];
  function start(next: typeof kind) {
    action.resetFeedback();
    setChecked(false);
    setKind(next);
    setMaterial(undefined);
    setCounterpart(undefined);
    setDispatch(undefined);
    setQuantity("");
    setRemark("");
    setDate(available.data?.businessDate ?? businessDate());
    setOperation(Crypto.randomUUID());
  }
  const labels = {
    IN: "Receive stock",
    CONSUME: "Use material",
    DISPATCH: "Dispatch material",
    RECEIVE: "Receive dispatch",
  };
  const choices = (kind === "IN" ? available.data?.materials : page?.balances) ?? [];
  const datePolicy = available.data?.businessDate
    ? { today: available.data.businessDate, window: available.data.backdateDays }
    : undefined;
  const dateIssue = businessDateError(date, workspace.role, datePolicy);
  const quantityIssue =
    !/^\d{1,13}(\.\d{1,2})?$/.test(quantity.trim()) || Number(quantity) <= 0
      ? "Enter a quantity greater than zero, with up to two decimals."
      : undefined;
  const otherMaterial = selectedMaterial?.name.trim().toLowerCase() === "other";
  const remarkIssue =
    otherMaterial && !remark.trim() ? "Describe what this material is." : undefined;
  const sourceIssue =
    kind === "RECEIVE" && !dispatch
      ? "Choose an incoming dispatch."
      : !selectedMaterial
        ? "Choose a material."
        : kind === "DISPATCH" && !counterpart
          ? "Choose a destination site."
          : undefined;
  const viewTitles = {
    types: "Material types",
    entry: "Material entry",
    history: "Movement history",
  };
  return (
    <Screen
      title={kind ? labels[kind] : view ? viewTitles[view] : "Materials"}
      eyebrow={workspace.site_name ?? workspace.company_name}
      appearance={kind ? "form" : undefined}
      parent={kind || view ? "Materials" : undefined}
      refresh={!kind && view === "history" && site ? queryRefresh(history) : undefined}
      onBack={
        kind
          ? () => {
              if (!action.busy) setKind(undefined);
            }
          : view
            ? () => setView(undefined)
            : onBack
      }
    >
      {!workspace.site_id && !kind && allSites.data?.sites.length ? (
        <Choices title="Site" items={allSites.data.sites} value={site} onChange={setSite} />
      ) : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {history.error ? <Copy error>{history.error.message}</Copy> : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      {kind ? (
        <Panel category="materials">
          {kind === "RECEIVE"
            ? page?.incoming.map((item) => (
                <Button
                  key={item.id}
                  title={`${item.name} · ${item.quantity} ${item.unit}`}
                  variant={dispatch === item.id ? "primary" : "secondary"}
                  onPress={() => {
                    setDispatch(item.id);
                    setMaterial(item);
                    setQuantity(String(item.quantity));
                  }}
                />
              ))
            : choices.map((item) => (
                <Button
                  key={item.id}
                  title={`${item.name} · ${item.unit}`}
                  variant={selectedMaterial?.id === item.id ? "primary" : "secondary"}
                  onPress={() => setMaterial(item)}
                />
              ))}
          {kind === "DISPATCH" ? (
            <>
              <Copy>Destination site</Copy>
              {allSites.data?.transferSites
                .filter((item) => item.id !== site)
                .map((item) => (
                  <Button
                    key={item.id}
                    title={item.name}
                    variant={counterpart === item.id ? "primary" : "secondary"}
                    onPress={() => setCounterpart(item.id)}
                  />
                ))}
            </>
          ) : null}
          {checked && sourceIssue ? <Copy error>{sourceIssue}</Copy> : null}
          <Field
            label={kind === "RECEIVE" ? "Quantity received" : "Quantity"}
            keyboardType="decimal-pad"
            value={quantity}
            error={checked ? quantityIssue : undefined}
            onChangeText={(value) => {
              action.resetFeedback();
              setQuantity(value);
            }}
          />
          <BusinessDate
            value={date}
            today={datePolicy?.today}
            window={datePolicy?.window}
            onChange={(value) => {
              action.resetFeedback();
              setDate(value);
            }}
            error={checked ? dateIssue : undefined}
          />
          <Field
            label={otherMaterial ? "Material description" : "Notes (optional)"}
            value={remark}
            maxLength={2000}
            error={checked ? remarkIssue : undefined}
            onChangeText={(value) => {
              action.resetFeedback();
              setRemark(value);
            }}
          />
          <Button
            title="Save movement"
            disabled={action.busy}
            onPress={() => {
              setChecked(true);
              if (dateIssue || quantityIssue || sourceIssue || remarkIssue) return;
              action.run(async () => {
                await queryRpc("save_material_movement", {
                  p_grant: grant,
                  p_id: operation,
                  p_site: site,
                  p_kind: kind,
                  p_material: kind === "RECEIVE" ? null : selectedMaterial?.id,
                  p_quantity: quantity,
                  p_date: date,
                  p_counterpart: counterpart ?? null,
                  p_dispatch: dispatch ?? null,
                  p_remark: remark.trim() || null,
                });
                setKind(undefined);
                await Promise.all([
                  cache.invalidateQueries({ queryKey: ["material-history", account] }),
                  cache.invalidateQueries({ queryKey: ["home", account] }),
                ]);
                return "Movement saved.";
              });
            }}
          />
        </Panel>
      ) : !view ? (
        <Panel>
          <SectionLink
            title="Material types"
            category="materials"
            onPress={() => setView("types")}
          />
          <SectionLink
            title="Material entry"
            category="materials"
            icon="plus"
            onPress={() => setView("entry")}
          />
          <SectionLink
            title="Movement history"
            category="materials"
            icon="clock"
            onPress={() => setView("history")}
          />
        </Panel>
      ) : view === "types" ? (
        <Panel title="Stock and material types">
          {available.isPending ? (
            <Loading />
          ) : available.error ? (
            <Copy error>{available.error.message}</Copy>
          ) : null}
          {available.data?.materials.length === 0 ? (
            <EmptyState category="materials" title="No material types available" />
          ) : null}
          {available.data?.materials.map((material) => {
            const balance = page?.balances.find((row) => row.id === material.id);
            return (
              <RecordRow
                key={material.id}
                title={material.name}
                subtitle={material.unit}
                category="materials"
                amount={balance ? String(balance.quantity) : undefined}
              />
            );
          })}
        </Panel>
      ) : site ? (
        <>
          {view === "entry" ? (
            <Panel>
              <SectionLink
                title="Receive stock"
                category="materials"
                icon="arrow-down-right"
                onPress={() => start("IN")}
              />
              <SectionLink
                title="Use material"
                category="materials"
                icon="clipboard-text"
                onPress={() => start("CONSUME")}
              />
              {allSites.data && allSites.data.transferSites.length > 1 ? (
                <SectionLink
                  title="Dispatch material"
                  category="materials"
                  icon="arrow-up-right"
                  onPress={() => start("DISPATCH")}
                />
              ) : null}
              {page?.incoming.length ? (
                <SectionLink
                  title="Receive dispatch"
                  category="materials"
                  icon="truck"
                  onPress={() => start("RECEIVE")}
                />
              ) : null}
            </Panel>
          ) : null}
          {view === "history" ? (
            <>
              <HistoryPeriod range={range} onChange={setRange} today={datePolicy?.today} />
              {history.isPending ? <Loading /> : null}
              {page?.balances.length ? (
                <Panel title="Stock on hand">
                  {page.balances.map((item) => (
                    <RecordRow
                      key={item.id}
                      title={item.name}
                      amount={item.quantity + " " + item.unit}
                      category="materials"
                    />
                  ))}
                </Panel>
              ) : null}
              <Panel title="Movement history">
                {history.data?.pages
                  .flatMap((batch) => batch.rows)
                  .map((item) => (
                    <RecordRow
                      key={item.id}
                      title={item.name}
                      subtitle={
                        dateLabel(item.business_date) +
                        " · " +
                        labels[item.kind as keyof typeof labels]
                      }
                      amount={item.quantity + " " + item.unit}
                      category="materials"
                    />
                  ))}
                {!history.isPending && !page?.rows.length && !history.error ? (
                  <EmptyState category="materials" title="No material movements yet" />
                ) : null}
              </Panel>
              {history.hasNextPage ? (
                <Button
                  title="Load more"
                  variant="secondary"
                  onPress={() => {
                    void history.fetchNextPage();
                  }}
                />
              ) : null}
              <Button
                title="Refresh"
                variant="secondary"
                onPress={() => {
                  void history.refetch();
                }}
              />
            </>
          ) : null}
        </>
      ) : (
        <Copy>Select a site.</Copy>
      )}
    </Screen>
  );
}
