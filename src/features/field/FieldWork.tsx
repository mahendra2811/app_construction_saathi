import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image } from "react-native";
import { clearDrafts, readDraft, saveDraft } from "@/src/infra/drafts";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { BusinessDate, HistoryPeriod, businessDateError, type HistoryRange } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";

export type FieldKind = "progress" | "damage" | "complaint" | "materials";
type RecordKind = Exclude<FieldKind, "materials">;
type Site = { id: string; name: string };
type Material = { id: string; name: string; unit: string };
type Bootstrap = { sites: Site[]; transferSites: Site[]; materials: Material[]; photosEnabled: boolean; businessDate?: string; backdateDays?: number|null };
type Entry = { id: string; number: number; own: boolean; text: string; business_date: string; siteName: string | null;
  status: string; severity: string | null; target: string | null; resolution_note: string | null; created_at: string; photos: string[] };
type Draft = { id: string; text: string; date: string; site: string | null; severity: string; target: string; photos: Record<string, string>; vehicle?: string };
type Movement = { id: string; name: string; quantity: number; unit: string; kind: string; business_date: string; created_at: string };
type MaterialPage = { rows: Movement[]; incoming: (Material & { quantity: number })[]; balances: (Material & { quantity: number })[] };

const titles: Record<FieldKind, string> = { progress: "Site progress", damage: "Damage reports", complaint: "Complaints", materials: "Materials" };
const siteDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
const businessDate = () => siteDate.format(new Date());
const dateLabel = (value: string) => value.split("-").reverse().join("/");

export function FieldWork({ kind, ...props }: { kind: FieldKind; account: string; workspace: Workspace; onBack: () => void }) {
  if (kind === "materials") return <Materials {...props} />;
  return <FieldRecords {...props} kind={kind} />;
}

type Props = { account: string; workspace: Workspace; onBack: () => void };

function useBootstrap(props: Props, site: string | null) {
  return useQuery({
    queryKey: ["field-bootstrap", props.account, props.workspace.grant_id, site],
    queryFn: ({ signal }) => queryRpc<Bootstrap>("field_bootstrap", { p_grant: props.workspace.grant_id, p_site: site }, signal),
  });
}

function FieldRecords({ kind, ...props }: Props & { kind: RecordKind }) {
  const { workspace, account, onBack } = props;
  const grant = workspace.grant_id;
  const cache = useQueryClient();
  const action = useAction();
  const [checked, setChecked] = useState(false);
  const [draft, setDraft] = useState<Draft>();
  const [active, setActive] = useState<Entry>();
  const [number, setNumber] = useState("");
  const [filter, setFilter] = useState<number>();
  const [range,setRange] = useState<HistoryRange>();
  const [note, setNote] = useState("");
  const [confirmation, setConfirmation] = useState<"RESOLVED" | "WITHDRAWN">();
  const [viewPhoto, setViewPhoto] = useState<string>();
  const bootstrap = useBootstrap(props, workspace.site_id);
  const queryKey = ["field-history", account, grant, kind, filter, range?.from, range?.to];
  const history = useInfiniteQuery({
    queryKey,
    initialPageParam: null as { date: string; id: string } | null,
    queryFn: ({ pageParam, signal }) => queryRpc<Entry[]>("field_history_period", {
      p_grant: grant, p_kind: kind, p_before: pageParam?.date ?? null, p_before_id: pageParam?.id ?? null, p_number: filter ?? null,
      p_from:range?.from??null,p_to:range?.to??null,
    }, signal),
    getNextPageParam: (page) => {
      const last = page.at(-1);
      return page.length === 30 && last ? { date: last.created_at, id: last.id } : undefined;
    },
  });
  const vehicleDamage = kind === "damage" && workspace.role === "driver";
  const vehicles = useQuery({
    queryKey:["fleet",account,grant,undefined],
    enabled:vehicleDamage,
    queryFn:({signal}) => queryRpc<{vehicles:{id:string;registration:string;driver_grant:string}[]}>("fleet_snapshot",{p_grant:grant,p_site:workspace.site_id},signal),
  });
  const canCreate = !(kind === "complaint" && workspace.role === "owner");

  function choosePhoto(slot: string, camera: boolean) {
    if (!draft) return;
    action.run(async () => {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) throw new Error("Allow camera access or choose an existing photo.");
      const input = camera ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"] }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"] });
      const asset = input.assets?.[0];
      if (!asset) return;
      const editor = ImageManipulator.manipulate(asset.uri);
      if (asset.width > 1280) editor.resize({ width: 1280, height: null });
      const image = await (await editor.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.65 });
      setDraft({ ...draft, photos: { ...draft.photos, [slot]: image.uri } });
    });
  }

  function cleanPhotos(photos: Record<string, string>) {
    for (const uri of Object.values(photos)) {
      const file = new File(uri);
      if (file.exists) file.delete();
    }
  }

  const feedback = <>{action.error ? <Copy error>{action.error}</Copy> : null}{action.message ? <Copy>{action.message}</Copy> : null}{action.busy ? <Loading /> : null}</>;
  if (draft) {
    const slots = kind === "progress" ? ["site","bill"] : ["evidence"];
    const update = (next: Partial<Draft>) => { action.resetFeedback(); setDraft({ ...draft, ...next }); };
    const datePolicy=bootstrap.data?.businessDate?{today:bootstrap.data.businessDate,window:bootstrap.data.backdateDays}:undefined;
    const dateIssue = kind === "complaint" ? undefined : businessDateError(draft.date, workspace.role,datePolicy);
    const textIssue = !draft.text.trim() ? "Enter a description." : undefined;
    const scopeIssue = vehicleDamage && !draft.vehicle ? "Choose an assigned vehicle." : !vehicleDamage && !draft.site && (kind !== "complaint" || draft.target === "SITE_MANAGER") ? "Choose a site." : undefined;
    return <Screen title={kind === "progress" ? "Record progress" : kind === "damage" ? "Report damage" : "Submit complaint"} eyebrow={workspace.company_name}>
      {kind === "complaint" ? <>
        <Copy>Send to</Copy>
        <Button title="Owner only" variant={draft.target === "OWNER" ? "primary" : "secondary"} onPress={() => update({ target:"OWNER" })} />
        {workspace.role !== "site_manager" && (workspace.site_id || Boolean(bootstrap.data?.sites.length)) ?
          <Button title="Site Manager" variant={draft.target === "SITE_MANAGER" ? "primary" : "secondary"} onPress={() => update({ target:"SITE_MANAGER" })} /> : null}
      </> : null}
      {workspace.site_name ? <Copy>{workspace.site_name}</Copy> : bootstrap.data?.sites.map((site) =>
        <Button key={site.id} title={site.name} variant={draft.site === site.id ? "primary" : "secondary"} onPress={() => update({ site: site.id })} />)}
      {vehicleDamage ? <>
        <Copy>Assigned vehicle</Copy>
        {vehicles.isPending ? <Loading/> : null}
        {vehicles.error ? <Copy error>{vehicles.error.message}</Copy> : null}
        {vehicles.data?.vehicles.filter((item) => item.driver_grant === grant).map((item) =>
          <Button key={item.id} title={item.registration} variant={draft.vehicle === item.id ? "primary":"secondary"}
            onPress={() => update({ vehicle:item.id })} />)}
        {vehicles.data && !vehicles.data.vehicles.some((item) => item.driver_grant === grant) ? <Copy>Ask your manager to assign a vehicle.</Copy> : null}
      </> : null}
      {kind === "damage" ? <><Copy>Severity</Copy>
        {["LOW","MEDIUM","HIGH"].map((item) => <Button key={item} title={item.toLowerCase()} variant={draft.severity === item ? "primary" : "secondary"} onPress={() => update({ severity: item })} />)}
      </> : null}
      {checked&&scopeIssue?<Copy error>{scopeIssue}</Copy>:null}
      {kind !== "complaint" ? <BusinessDate value={draft.date} today={datePolicy?.today} window={datePolicy?.window} onChange={(date) => update({ date })} error={checked?dateIssue:undefined} /> : null}
      <Field label={kind === "progress" ? "What work was completed?" : "Describe the issue"} multiline value={draft.text}
        maxLength={4000} onChangeText={(text) => update({ text })} error={checked?textIssue:undefined} />
      {bootstrap.data?.photosEnabled ? slots.map((slot) => <PhotoInput key={slot} slot={slot} uri={draft.photos[slot]}
        onPick={(camera) => choosePhoto(slot,camera)} onRemove={() => {
          const photos = { ...draft.photos };
          const removed = photos[slot];
          if (removed) cleanPhotos({ [slot]: removed });
          delete photos[slot];
          setDraft({ ...draft, photos });
        }} />) : null}
      {feedback}
      <Button title="Submit" disabled={action.busy} onPress={() => {setChecked(true);if(dateIssue||textIssue||scopeIssue)return;action.run(async () => {
        const scoped = {
          p_grant:grant,p_id:draft.id,p_date:draft.date,p_text:draft.text.trim(),p_severity:kind==="damage"?draft.severity:null,p_slots:Object.keys(draft.photos),
        };
        const result = await queryRpc<{photos:Record<string,string>}>(vehicleDamage ? "report_vehicle_damage" : "save_field_record", vehicleDamage
          ? {...scoped,p_vehicle:draft.vehicle} : {
          ...scoped,p_kind:kind,p_site:draft.site,p_target:kind==="complaint"?draft.target:null,
        });
        for (const [slot, uri] of Object.entries(draft.photos)) {
          const path = result.photos[slot];
          if (!path) throw new Error("The photo slot is unavailable.");
          const file = new File(uri);
          if (!file.exists) throw new Error("A draft photo is missing. Add the photo again before retrying.");
          const { error } = await workspaceStorage(grant).upload(path, await file.arrayBuffer(), { contentType: "image/jpeg", upsert: true });
          if (error) throw new Error(`The record was saved. Retry the photo upload. ${error.message}`);
        }
        await clearDrafts(account,grant,kind);
        cleanPhotos(draft.photos);
        setDraft(undefined);
        setChecked(false);
        await Promise.all([cache.invalidateQueries({ queryKey: ["field-history",account] }),cache.invalidateQueries({ queryKey: ["home",account] })]);
        return "Record saved.";
      });}} />
      <Button title="Save local draft" variant="secondary" disabled={action.busy} onPress={() => action.run(async () => {
        await saveDraft(account,grant,kind,draft);
        setDraft(undefined);
        setChecked(false);
        return "Draft saved on this device.";
      })} />
      <Button title="Back" variant="secondary" disabled={action.busy} onPress={() => {setChecked(false);action.resetFeedback();setDraft(undefined);}} />
    </Screen>;
  }

  if (active) return <Screen title={`${titles[kind]} · #${active.number}`} eyebrow={active.siteName ?? workspace.company_name}>
    <Copy>{dateLabel(active.business_date)} · {active.status.toLowerCase()}</Copy>
    {active.severity ? <Copy>Severity {active.severity.toLowerCase()}</Copy> : null}
    {active.target ? <Copy>{active.target === "OWNER" ? "Owner only" : "Site Manager"}</Copy> : null}
    <Copy>{active.text}</Copy>
    {active.resolution_note ? <Copy>{active.resolution_note}</Copy> : null}
    {active.photos.map((path, index) => <Button key={path} title={`View photo ${index + 1}`} variant="secondary" onPress={() => action.run(async () => {
      const { data, error } = await workspaceStorage(grant).createSignedUrl(path,30);
      if (error || !data) throw new Error("This photo is unavailable.");
      setViewPhoto(data.signedUrl);
    })} />)}
    {viewPhoto ? <Image source={{ uri: viewPhoto }} accessibilityLabel="Record photo" style={{ height: 240, width: "100%" }} resizeMode="contain" /> : null}
    {active.status === "OPEN" && kind !== "progress" && !active.own && ["owner","site_manager"].includes(workspace.role) ?
      <Button title="Resolve" onPress={() => {setChecked(false);action.resetFeedback();setConfirmation("RESOLVED");}} /> : null}
    {active.status === "OPEN" && kind === "complaint" && active.own ? <Button title="Withdraw" variant="danger" onPress={() => setConfirmation("WITHDRAWN")} /> : null}
    {confirmation && confirmation === "RESOLVED" && kind === "damage" ? <Field label="Resolution note" value={note} error={checked&&!note.trim()?"Describe how the damage was resolved.":undefined} onChangeText={(value)=>{action.resetFeedback();setNote(value);}} /> : null}
    {confirmation ? <Button title={confirmation === "RESOLVED" ? "Confirm resolution" : "Confirm withdrawal"} variant="danger"
      disabled={action.busy}
      onPress={() => {setChecked(true);if(confirmation==="RESOLVED"&&kind==="damage"&&!note.trim())return;action.run(async () => {
        await queryRpc("field_decision",{ p_grant:grant,p_id:active.id,p_status:confirmation,p_note:note.trim() || null });
        setActive(undefined);
        setConfirmation(undefined);
        await Promise.all([cache.invalidateQueries({queryKey:["field-history",account]}),cache.invalidateQueries({queryKey:["home",account]})]);
        setChecked(false);
        return "Decision recorded.";
      });}} /> : null}
    {feedback}
    <Button title="Back" variant="secondary" onPress={() => { setActive(undefined); setConfirmation(undefined); setViewPhoto(undefined); setNote(""); setChecked(false); action.resetFeedback(); }} />
  </Screen>;

  const rows = history.data?.pages.flat() ?? [];
  return <Screen title={titles[kind]} eyebrow={workspace.site_name ?? workspace.company_name}>
    {canCreate ? <Button title={kind === "progress" ? "Add progress" : kind === "damage" ? "Report damage" : "New complaint"} disabled={action.busy}
      onPress={() => action.run(async () => {
        setChecked(false);
        const saved = await readDraft<Draft>(account,grant,kind);
        setDraft(saved ?? { id:Crypto.randomUUID(),text:"",date:bootstrap.data?.businessDate??businessDate(),
          site:workspace.site_id ?? (bootstrap.data?.sites.length === 1 ? bootstrap.data.sites[0]?.id ?? null : null),
          severity:"MEDIUM",vehicle:vehicles.data?.vehicles.find((item)=>item.driver_grant===grant)?.id,target:workspace.role === "site_manager" || !workspace.site_id ? "OWNER" : "SITE_MANAGER",photos:{} });
      })} /> : null}
    {kind === "complaint" && workspace.role === "owner" ? <>
      <Field label="Complaint number" keyboardType="number-pad" value={number} onChangeText={setNumber} error={checked&&number&&(!/^\d{1,12}$/.test(number)||Number(number)<1)?"Enter a valid complaint number.":undefined} />
      <Button title="Find complaint" variant="secondary" onPress={() => {setChecked(true);if(!number||(/^\d{1,12}$/.test(number)&&Number(number)>0))setFilter(number ? Number(number) : undefined);}} />
    </> : null}
    <HistoryPeriod range={range} onChange={setRange} today={bootstrap.data?.businessDate}/>
    {feedback}
    {history.isPending ? <Loading /> : history.error ? <Copy error>{history.error.message}</Copy> : !rows.length ? <Copy>No records yet.</Copy> : null}
    {rows.map((entry) => <Button key={entry.id} title={`#${entry.number} · ${dateLabel(entry.business_date)} · ${entry.text.slice(0,62)}`}
      variant="secondary" onPress={() => setActive(entry)} />)}
    {history.hasNextPage ? <Button title="Load more" variant="secondary" disabled={history.isFetchingNextPage} onPress={() => { void history.fetchNextPage(); }} /> : null}
    <Button title="Refresh" variant="secondary" onPress={() => { void history.refetch(); }} />
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;
}

function PhotoInput({ slot, uri, onPick, onRemove }: { slot: string; uri?: string; onPick: (camera: boolean) => void; onRemove: () => void }) {
  const title = slot === "site" ? "Site photo" : slot === "bill" ? "Bill photo" : "Evidence photo";
  return <>
    {uri ? <><Image source={{ uri }} accessibilityLabel={title} style={{ height: 140, width: "100%" }} resizeMode="contain" />
      <Button title={`Remove ${title.toLowerCase()}`} variant="secondary" onPress={onRemove} /></> : <>
      <Button title={`Take ${title.toLowerCase()}`} variant="secondary" onPress={() => onPick(true)} />
      <Button title={`Choose ${title.toLowerCase()}`} variant="secondary" onPress={() => onPick(false)} />
    </>}
  </>;
}

function Materials(props: Props) {
  const { workspace,account,onBack } = props;
  const grant = workspace.grant_id;
  const action = useAction();
  const [checked,setChecked]=useState(false);
  const cache = useQueryClient();
  const [selectedSite,setSite] = useState<string>();
  const [range,setRange] = useState<HistoryRange>();
  const [kind,setKind] = useState<"IN"|"CONSUME"|"DISPATCH"|"RECEIVE">();
  const [selectedMaterial,setMaterial] = useState<Material>();
  const [counterpart,setCounterpart] = useState<string>();
  const [dispatch,setDispatch] = useState<string>();
  const [quantity,setQuantity] = useState("");
  const [date,setDate] = useState(businessDate);
  const [remark,setRemark] = useState("");
  const [operation,setOperation] = useState("");
  const allSites = useBootstrap(props,workspace.site_id);
  const site = workspace.site_id ?? selectedSite ?? (allSites.data?.sites.length===1 ? allSites.data.sites[0]?.id : undefined);
  const available = useBootstrap(props,site ?? null);
  const key = ["material-history",account,grant,site,range?.from,range?.to];
  const history = useInfiniteQuery({
    queryKey:key, enabled:Boolean(site), initialPageParam:null as { date:string; id:string } | null,
    queryFn:({ signal,pageParam }) => queryRpc<MaterialPage>("material_history_period",{ p_grant:grant,p_site:site,
      p_before:pageParam?.date ?? null,p_before_id:pageParam?.id ?? null,p_from:range?.from??null,p_to:range?.to??null },signal),
    getNextPageParam:(page) => {
      const last=page.rows.at(-1);
      return page.rows.length === 30 && last ? { date:last.created_at,id:last.id } : undefined;
    },
  });
  const page=history.data?.pages[0];
  function start(next: typeof kind) {
    action.resetFeedback(); setChecked(false);
    setKind(next); setMaterial(undefined); setCounterpart(undefined); setDispatch(undefined); setQuantity(""); setRemark(""); setDate(available.data?.businessDate??businessDate()); setOperation(Crypto.randomUUID());
  }
  const labels={ IN:"Receive stock",CONSUME:"Use material",DISPATCH:"Dispatch material",RECEIVE:"Receive dispatch" };
  const choices=(kind==="IN" ? available.data?.materials : page?.balances) ?? [];
  const datePolicy=available.data?.businessDate?{today:available.data.businessDate,window:available.data.backdateDays}:undefined;
  const dateIssue=businessDateError(date,workspace.role,datePolicy);
  const quantityIssue=!/^\d{1,13}(\.\d{1,3})?$/.test(quantity.trim())||Number(quantity)<=0?"Enter a quantity greater than zero, with up to three decimals.":undefined;
  const sourceIssue=kind==="RECEIVE"&&!dispatch?"Choose an incoming dispatch.":!selectedMaterial?"Choose a material.":kind==="DISPATCH"&&!counterpart?"Choose a destination site.":undefined;
  return <Screen title={kind ? labels[kind] : "Materials"} eyebrow={workspace.site_name ?? workspace.company_name}>
    {!workspace.site_id && !kind ? allSites.data?.sites.map((item) => <Button key={item.id} title={item.name} variant={site===item.id ? "primary":"secondary"} onPress={() => setSite(item.id)} />) : null}
    {action.error ? <Copy error>{action.error}</Copy> : null}
    {history.error ? <Copy error>{history.error.message}</Copy> : null}
    {action.message ? <Copy>{action.message}</Copy> : null}
    {kind ? <>
      {kind==="RECEIVE" ? page?.incoming.map((item) => <Button key={item.id} title={`${item.name} · ${item.quantity} ${item.unit}`} variant={dispatch===item.id ? "primary":"secondary"}
        onPress={() => { setDispatch(item.id);setMaterial(item);setQuantity(String(item.quantity)); }} />)
        : choices.map((item) => <Button key={item.id} title={`${item.name} · ${item.unit}`} variant={selectedMaterial?.id===item.id ? "primary":"secondary"} onPress={() => setMaterial(item)} />)}
      {kind==="DISPATCH" ? <><Copy>Destination site</Copy>{allSites.data?.transferSites.filter((item) => item.id!==site).map((item) =>
        <Button key={item.id} title={item.name} variant={counterpart===item.id ? "primary":"secondary"} onPress={() => setCounterpart(item.id)} />)}</> : null}
      {checked&&sourceIssue?<Copy error>{sourceIssue}</Copy>:null}
      <Field label={kind==="RECEIVE"?"Quantity received":"Quantity"} keyboardType="decimal-pad" value={quantity} error={checked?quantityIssue:undefined} onChangeText={(value)=>{action.resetFeedback();setQuantity(value);}} />
      <BusinessDate value={date} today={datePolicy?.today} window={datePolicy?.window} onChange={(value)=>{action.resetFeedback();setDate(value);}} error={checked?dateIssue:undefined} />
      <Field label="Notes (optional)" value={remark} maxLength={2000} onChangeText={(value)=>{action.resetFeedback();setRemark(value);}} />
      <Button title="Save movement" disabled={action.busy}
        onPress={() => {setChecked(true);if(dateIssue||quantityIssue||sourceIssue)return;action.run(async () => {
          await queryRpc("save_material_movement",{ p_grant:grant,p_id:operation,p_site:site,p_kind:kind,p_material:kind==="RECEIVE" ? null : selectedMaterial?.id,
            p_quantity:quantity,p_date:date,p_counterpart:counterpart ?? null,p_dispatch:dispatch ?? null,p_remark:remark.trim() || null });
          setKind(undefined);
          await Promise.all([cache.invalidateQueries({ queryKey:["material-history",account] }),cache.invalidateQueries({ queryKey:["home",account] })]);
          return "Movement saved.";
        });}} />
    </> : site ? <>
      <Button title="Receive stock" onPress={() => start("IN")} />
      <Button title="Use material" variant="secondary" onPress={() => start("CONSUME")} />
      {allSites.data && allSites.data.transferSites.length>1 ? <Button title="Dispatch material" variant="secondary" onPress={() => start("DISPATCH")} /> : null}
      {page?.incoming.length ? <Button title="Receive dispatch" variant="secondary" onPress={() => start("RECEIVE")} /> : null}
      <HistoryPeriod range={range} onChange={setRange} today={datePolicy?.today}/>
      {history.isPending ? <Loading /> : null}
      {page?.balances.map((item) => <Copy key={item.id}>{item.name} · {item.quantity} {item.unit} in stock</Copy>)}
      {history.data?.pages.flatMap((item) => item.rows).map((item) =>
        <Copy key={item.id}>{dateLabel(item.business_date)} · {labels[item.kind as keyof typeof labels]} · {item.name} · {item.quantity} {item.unit}</Copy>)}
      {history.hasNextPage ? <Button title="Load more" variant="secondary" onPress={() => { void history.fetchNextPage(); }} /> : null}
      {!history.isPending && !page?.rows.length && !history.error ? <Copy>No material movements yet.</Copy> : null}
      <Button title="Refresh" variant="secondary" onPress={() => { void history.refetch(); }} />
    </> : <Copy>Select a site.</Copy>}
    <Button title="Back" variant="secondary" onPress={kind ? () => setKind(undefined) : onBack} />
  </Screen>;
}
