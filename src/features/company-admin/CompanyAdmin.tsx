import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";
import { FormPolicySettings } from "./FormPolicySettings";
import { Choices, option } from "@/src/ui/workflowFields";
import { moneyAmountError, rupees, toPaise } from "../money/paise";

type Site = { id: string; name: string; address: string | null; active: boolean };
type Person = { id: string; site_id: string; name: string; phone: string; email: string | null; skill: string | null; guardian_name: string | null; guardian_phone: string | null; remark: string | null; reference?: string | null; user_id: string | null; active: boolean };
type Crew = { id: string; site_id: string; name: string; supervisor_id: string | null; members: string[]; active: boolean };
type Grant = { id: string; email: string; role: Role; active: boolean; siteId: string | null; userId: string };
type Invite = { id: string; email: string; role: Role; expired: boolean; siteId: string | null };
type Snapshot = { company: { name: string; email: string | null; photosEnabled: boolean; cutoff: string }; sites: Site[]; people: Person[]; crews: Crew[]; grants: Grant[]; invites: Invite[] };
type Form = { kind: "company" | "site" | "person" | "crew" | "material" | "grant"; values: Record<string, unknown> };

export function CompanyAdmin({ account, workspace, onBack, onInvite }: {
  account: string; workspace: Workspace; onBack: () => void; onInvite: (invite?: Invite) => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [form, setForm] = useState<Form>();
  const [editingPolicy, setEditingPolicy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [memberOperation,setMemberOperation] = useState<string>();
  const [review, setReview] = useState<{ action: string; id: string; title: string }>();
  const isOwner = workspace.role === "owner";
  const key = ["company-admin", account, workspace.grant_id];
  const snapshot = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => queryRpc<Snapshot>("company_admin_snapshot", { p_grant: workspace.grant_id }, signal),
  });
  const memberId=form?.kind==="person"?form.values.id:undefined;
  const pay = useQuery({ queryKey:["member-pay",account,workspace.grant_id,memberId], enabled:typeof memberId==="string"&&showMore,
    queryFn:({signal})=>queryRpc<{id:string;period:string;amountPaise:string;ownerOnly:boolean;date:string}[]>("member_pay_history",{p_grant:workspace.grant_id,p_person:memberId},signal),
  });

  const feedback = <>{action.error ? <Copy error>{action.error}</Copy> : null}{action.message ? <Copy>{action.message}</Copy> : null}{action.busy ? <Loading /> : null}</>;
  if (!snapshot.data) return <Screen title="Company admin">
    {snapshot.error ? <><Copy error>{snapshot.error.message}</Copy><Button title="Retry" onPress={() => { void snapshot.refetch(); }} /></> : <Loading />}
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;

  const data = snapshot.data;
  const activeSites = data.sites.filter((item) => item.active);
  const defaultSite = workspace.site_id ?? (activeSites.length === 1 ? activeSites[0]?.id : undefined);

  if (editingPolicy) return <FormPolicySettings account={account} workspace={workspace} sites={activeSites} onBack={()=>setEditingPolicy(false)}/>;

  function start(next: Form) {
    action.resetFeedback();
    setChecked(false);
    setShowMore(false);
    setMemberOperation(next.kind==="person"?Crypto.randomUUID():undefined);
    setForm(next);
  }

  function store(kind: string, values: Record<string, unknown>) {
    action.run(async () => {
      if (kind==="person") await queryRpc("save_member_form",{p_grant:workspace.grant_id,p_operation:memberOperation,p_data:values});
      else await queryRpc("company_admin_save", { p_grant: workspace.grant_id, p_action: kind, p_data: values });
      await Promise.all(["company-admin", "member-pay", "workspaces", "home", "field-bootstrap", "fleet", "money", "report-sites"].map((area) =>
        cache.invalidateQueries({ queryKey: area === "report-sites" ? [area] : [area, account] })));
      setForm(undefined);
      setReview(undefined);
      return "Saved.";
    });
  }

  if (review) return <Screen title={review.title}>
    <Copy>This change takes effect immediately.</Copy>{feedback}
    <Button title="Confirm" variant="danger" disabled={action.busy} onPress={() => store(review.action, { id: review.id })} />
    <Button title="Cancel" variant="secondary" onPress={() => setReview(undefined)} />
  </Screen>;

  if (form) {
    const { kind, values } = form;
    const string = (key: string) => typeof values[key] === "string" ? values[key] : "";
    const set = (key: string, value: unknown) => { action.resetFeedback(); setForm({ kind, values: { ...values, [key]: value } }); };
    const existingPerson = kind === "person" ? data.people.find((person) => person.id === values.id) : undefined;
    const savedPhones = { phone: existingPerson?.phone, guardianPhone: existingPerson?.guardian_phone };
    const phoneNumber = (key: keyof typeof savedPhones) => {
      const raw = string(key).trim();
      if (raw === savedPhones[key]) return raw;
      if (!/^\+?[\d\s()-]*$/.test(raw)) return raw;
      const digits = raw.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
      if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
      return digits;
    };
    const validPhone = (key: keyof typeof savedPhones) => /^\d{10}$/.test(phoneNumber(key)) ||
      (phoneNumber(key) === savedPhones[key] && /^\+?\d{8,15}$/.test(phoneNumber(key)));
    const maxName = kind === "person" || kind === "material" ? 120 : 100;
    const minName = kind === "company" || kind === "site" ? 2 : 1;
    const errors: Record<string, string|undefined> = {
      name:kind!=="grant"&&(string("name").trim().length<minName||string("name").trim().length>maxName)?`Enter a name with ${minName} to ${maxName} characters.`:undefined,
      phone:kind==="person"&&!validPhone("phone")?"Enter a 10-digit mobile number.":undefined,
      guardianPhone:kind==="person"&&string("guardianPhone").trim()&&!validPhone("guardianPhone")?"Enter a 10-digit guardian mobile number.":undefined,
      guardianName:kind==="person"&&string("guardianName").trim().length>120?"Keep the guardian name to 120 characters.":undefined,
      email:["person","company"].includes(kind)&&string("email").trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(string("email").trim())?"Enter a valid email address.":undefined,
      remark:kind==="person"&&string("remark").trim().length>200?"Keep notes to 200 characters.":undefined,
      reference:kind==="person"&&string("reference").trim().length>200?"Keep the reference to 200 characters.":undefined,
      payAmount:kind==="person"&&(string("payAmount").trim()||string("payPeriod"))?moneyAmountError(string("payAmount")):undefined,
      payPeriod:kind==="person"&&string("payAmount").trim()&&!string("payPeriod")?"Choose a pay period.":undefined,
      cutoff:kind==="company"&&string("cutoff")&&!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(string("cutoff"))?"Enter an India time in 24-hour format, such as 20:00.":undefined,
      role:kind==="grant"&&!values.role?"Choose a workspace role.":undefined,
      site:((kind==="person"||kind==="crew")||(kind==="grant"&&Boolean(values.role)&&values.role!=="owner"&&values.role!=="accountant"))&&!values.siteId?"Choose a site.":undefined,
      unit:kind==="material"&&!values.unit?"Choose a unit.":undefined,
    };
    const field = (key: string, label: string, phone = false) => <Field label={label} keyboardType={phone ? "phone-pad" : key==="email"?"email-address":"default"} value={String(string(key))} onChangeText={(value) => set(key, value)} error={checked?errors[key]:undefined} />;
    const members = Array.isArray(values.members) ? values.members as string[] : [];
    return <Screen title={{ company: "Company settings", site: "Site details", person: "Person details", crew: "Crew details", material: "New material", grant: "Add workspace role" }[kind]}>
      {kind !== "grant" ? field("name", kind === "company" ? "Company name" : "Name") : null}
      {kind === "company" ? <>{field("email", "Contact email")}{field("cutoff", "Daily cutoff (HH:MM, India time)")}
        <Button title={values.photosEnabled ? "Record photos enabled" : "Record photos disabled"} variant="secondary" onPress={() => set("photosEnabled", !values.photosEnabled)} /></> : null}
      {kind === "site" ? field("address", "Address") : null}
      {kind === "person" ? <>{field("phone", "Phone", true)}
        <Button title={showMore?"Hide optional details":"Show optional details"} variant="secondary" onPress={()=>setShowMore(!showMore)}/>
        {showMore?<>{field("email", "Email (optional)")}
        <Copy>Skill (optional)</Copy>
        {["UNSKILLED","SEMI_SKILLED","SKILLED","OPERATOR","DRIVER"].map((skill) =>
          <Button key={skill} title={skill.toLowerCase().replace("_"," ")} variant={values.skill === skill ? "primary" : "secondary"} onPress={() => set("skill", values.skill === skill ? "" : skill)} />)}
        {field("guardianName", "Guardian name (optional)")}{field("guardianPhone", "Guardian phone (optional)", true)}{field("remark", "Notes (optional)")}{field("reference", "Reference (optional)")}
        <Choices title="Add to crew (optional)" items={[option("","No crew"),...data.crews.filter(crew=>crew.active&&crew.site_id===values.siteId)]} value={String(string("crewId"))} onChange={(value)=>set("crewId",value)}/>
        <Field label="Pay amount (optional, ₹)" keyboardType="decimal-pad" value={String(string("payAmount"))} onChangeText={(value)=>set("payAmount",value)} error={checked?errors.payAmount:undefined}/>
        <Choices title="Pay period" items={[option("","None"),option("DAILY","Daily"),option("MONTHLY","Monthly"),option("YEARLY","Yearly")]} value={String(string("payPeriod"))}
          error={checked?errors.payPeriod:undefined} onChange={(value)=>set("payPeriod",value)}/>
        {isOwner&&string("payPeriod")?<Button title={values.ownerOnly?"Owner-only pay":"Visible to site management"} variant="secondary" onPress={()=>set("ownerOnly",!values.ownerOnly)}/>:null}
        {pay.error?<Copy error>{pay.error.message}</Copy>:null}
        {pay.data?.map(item=><Copy key={item.id}>{item.date} · {rupees(item.amountPaise)} · {item.period.toLowerCase()}{item.ownerOnly?" · Owner only":""}</Copy>)}
        </>:null}</> : null}
      {kind === "grant" ? <>{(Object.keys(roleLabels) as Role[]).map((role) =>
        <Button key={role} title={roleLabels[role]} variant={values.role === role ? "primary" : "secondary"}
          onPress={() => {action.resetFeedback();setForm({ kind, values: { ...values, role, siteId: role === "owner" || role === "accountant" ? null : defaultSite } });}} />)}</> : null}
      {(kind === "person" || kind === "crew" || kind === "material" || kind === "grant") && values.role !== "owner" && !values.id ? <>
        <Copy>Site</Copy>
        {isOwner && (kind === "material" || values.role === "accountant") ? <Button title="Company-wide" variant={!values.siteId ? "primary" : "secondary"} onPress={() => set("siteId", null)} /> : null}
        {activeSites.map((site) => <Button key={site.id} title={site.name} variant={site.id === values.siteId ? "primary" : "secondary"}
          onPress={() => {action.resetFeedback();setForm({ kind, values: { ...values, siteId: site.id, members: [], supervisorId: null, crewId:"" } });}} />)}
      </> : null}
      {kind === "person" && isOwner && typeof values.id === "string" && values.active ? <>
        <Copy>Linked login</Copy>
        <Button title={values.user_id ? "Unlink login" : "No linked login"} variant="secondary" disabled={!values.user_id || action.busy}
          onPress={() => action.run(async () => {
            await queryRpc("set_person_login", { p_grant:workspace.grant_id,p_person:values.id });
            await cache.invalidateQueries({ queryKey:key });
            set("user_id",null);
            return "Login unlinked.";
          })} />
        {[...new Map(data.grants.filter((grant) => grant.active && (!grant.siteId || grant.siteId===values.siteId)).map((grant) => [grant.userId,grant])).values()].map((grant) =>
          <Button key={grant.userId} title={grant.email} variant={grant.userId===values.user_id ? "primary" : "secondary"} disabled={action.busy}
            onPress={() => action.run(async () => {
              await queryRpc("set_person_login", { p_grant:workspace.grant_id,p_person:values.id,p_user:grant.userId });
              await cache.invalidateQueries({ queryKey:key });
              set("user_id",grant.userId);
              return "Login linked.";
            })} />)}
      </> : null}
      {kind === "crew" ? <>
        <Copy>Supervisor and crew members</Copy>
        {data.people.filter((person) => person.active && person.site_id === values.siteId).map((person) => <Button key={person.id}
          title={`${person.name} · ${values.supervisorId === person.id ? "Supervisor" : members.includes(person.id) ? "Member" : "Add member"}`}
          variant={members.includes(person.id) || values.supervisorId === person.id ? "primary" : "secondary"}
          onPress={() => {
            if (values.supervisorId === person.id) setForm({ kind, values: { ...values, supervisorId: null, members: members.filter((id) => id !== person.id) } });
            else if (members.includes(person.id)) setForm({ kind, values: { ...values, supervisorId: person.id } });
            else set("members", [...members, person.id]);
          }} />)}
      </> : null}
      {kind === "material" ? <><Copy>Unit</Copy>
        {["BAG","KG","CFT","NOS","MT","LITRE"].map((unit) => <Button key={unit} title={unit} variant={values.unit === unit ? "primary" : "secondary"} onPress={() => set("unit", unit)} />)}</> : null}
      {values.id && typeof values.active === "boolean" ? <Button title={values.active ? "Active" : "Inactive"} variant="secondary" onPress={() => set("active", !values.active)} /> : null}
      {feedback}
      {checked&&[errors.role,errors.site,errors.unit].filter(Boolean).map((error)=><Copy key={error} error>{error}</Copy>)}
      <Button title="Save" disabled={action.busy} onPress={() => {
        setChecked(true);
        if (errors.email||errors.guardianPhone||errors.guardianName||errors.remark||errors.reference||errors.payAmount||errors.payPeriod) setShowMore(true);
        if (Object.values(errors).some(Boolean)) return;
        const hasPay=kind==="person"&&Boolean(string("payAmount").trim());
        store(kind,kind==="person"?{...values,phone:phoneNumber("phone"),guardianPhone:phoneNumber("guardianPhone"),
          payAmountPaise:hasPay?toPaise(String(string("payAmount"))):undefined,ownerOnly:hasPay&&isOwner&&Boolean(values.ownerOnly)}:values);
      }} />
      <Button title="Back" variant="secondary" disabled={action.busy} onPress={() => {setForm(undefined);action.resetFeedback();}} />
    </Screen>;
  }

  return <Screen title="Company admin" eyebrow={workspace.company_name}>
    <Button title="Expense form settings" variant="secondary" onPress={()=>setEditingPolicy(true)}/>
    {feedback}
    {snapshot.error ? <Copy error>{snapshot.error.message}</Copy> : null}
    {isOwner ? <>
      <Button title="Company settings" onPress={() => start({ kind: "company", values: data.company })} />
      <Button title="Add site" variant="secondary" onPress={() => start({ kind: "site", values: {} })} />
      {data.sites.map((site) => <Button key={site.id} title={`${site.name}${site.active ? "" : " · Inactive"}`} variant="secondary" onPress={() => start({ kind: "site", values: site })} />)}
      <Button title="Invite staff" variant="secondary" onPress={() => onInvite()} />
      {data.invites.map((invite) => <Copy key={invite.id}>
        {invite.email} · {roleLabels[invite.role]} · {invite.expired ? "Expired" : "Pending"}
      </Copy>)}
      {data.invites.map((invite) => <Button key={invite.id+ "revoke"} title={`Manage invitation for ${invite.email}`} variant="secondary" onPress={() => setReview({ action: "revoke_invite", id: invite.id, title: `Revoke invitation for ${invite.email}?` })} />)}
      {data.invites.map((invite) => <Button key={invite.id+"resend"} title={`Resend invitation for ${invite.email}`} variant="secondary" onPress={() => onInvite(invite)} />)}
      {data.grants.map((grant) => <Copy key={grant.id}>{grant.email} · {roleLabels[grant.role]} · {grant.active ? "Active" : "Disabled"}</Copy>)}
      {data.grants.filter((grant) => grant.active).map((grant) => <Button key={grant.id} title={`Remove ${roleLabels[grant.role]} access for ${grant.email}`} variant="secondary"
        onPress={() => setReview({ action: "disable_grant", id: grant.id, title: `Remove ${roleLabels[grant.role]} access?` })} />)}
      {[...new Map(data.grants.map((grant) => [grant.userId, grant])).values()].map((grant) =>
        <Button key={grant.userId} title={`Add role for ${grant.email}`} variant="secondary" onPress={() => start({ kind: "grant", values: { userId: grant.userId, siteId: defaultSite } })} />)}
    </> : null}
    {!isOwner ? data.sites.map(({ id,name,address }) => <Button key={id} title="Edit site details" variant="secondary"
      onPress={() => start({ kind:"site",values:{ id,name,address } })} />) : null}
    <Button title="Add person" variant="secondary" onPress={() => start({ kind: "person", values: { siteId: defaultSite } })} />
    {data.people.map((person) => <Button key={person.id} title={person.name} variant="secondary" onPress={() => start({ kind: "person",
      values: { ...person, siteId: person.site_id, guardianName: person.guardian_name, guardianPhone: person.guardian_phone },
    })} />)}
    <Button title="Add crew" variant="secondary" onPress={() => start({ kind: "crew", values: { siteId: defaultSite, members: [] } })} />
    {data.crews.map((crew) => <Button key={crew.id} title={crew.name} variant="secondary" onPress={() => start({ kind: "crew",
      values: { ...crew, siteId: crew.site_id, supervisorId: crew.supervisor_id },
    })} />)}
    <Button title="Add material" variant="secondary" onPress={() => start({ kind: "material", values: { siteId: defaultSite } })} />
    <Button title="Refresh" variant="secondary" disabled={snapshot.isFetching} onPress={() => {void snapshot.refetch();}} />
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;
}
