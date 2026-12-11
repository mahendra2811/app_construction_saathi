import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";

type Site = { id: string; name: string; address: string | null; active: boolean };
type Person = { id: string; site_id: string; name: string; phone: string; email: string | null; skill: string | null; guardian_name: string | null; guardian_phone: string | null; remark: string | null; user_id: string | null; active: boolean };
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
  const [review, setReview] = useState<{ action: string; id: string; title: string }>();
  const isOwner = workspace.role === "owner";
  const key = ["company-admin", account, workspace.grant_id];
  const snapshot = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => queryRpc<Snapshot>("company_admin_snapshot", { p_grant: workspace.grant_id }, signal),
  });

  const feedback = <>{action.error ? <Copy error>{action.error}</Copy> : null}{action.message ? <Copy>{action.message}</Copy> : null}{action.busy ? <Loading /> : null}</>;
  if (!snapshot.data) return <Screen title="Company admin">
    {snapshot.error ? <><Copy error>{snapshot.error.message}</Copy><Button title="Retry" onPress={() => { void snapshot.refetch(); }} /></> : <Loading />}
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;

  const data = snapshot.data;
  const activeSites = data.sites.filter((item) => item.active);
  const defaultSite = workspace.site_id ?? (activeSites.length === 1 ? activeSites[0]?.id : undefined);

  function store(kind: string, values: Record<string, unknown>) {
    action.run(async () => {
      await queryRpc("company_admin_save", { p_grant: workspace.grant_id, p_action: kind, p_data: values });
      await Promise.all([cache.invalidateQueries({ queryKey: key }), cache.invalidateQueries({ queryKey: ["workspaces", account] }),
        cache.invalidateQueries({ queryKey: ["home", account] }), cache.invalidateQueries({ queryKey: ["field-bootstrap", account, workspace.grant_id] })]);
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
    const set = (key: string, value: unknown) => setForm({ kind, values: { ...values, [key]: value } });
    const field = (key: string, label: string, phone = false) => <Field label={label} keyboardType={phone ? "phone-pad" : "default"} value={String(string(key))} onChangeText={(value) => set(key, value)} />;
    const members = Array.isArray(values.members) ? values.members as string[] : [];
    return <Screen title={{ company: "Company settings", site: "Site details", person: "Person details", crew: "Crew details", material: "New material", grant: "Add workspace role" }[kind]}>
      {kind !== "grant" ? field("name", kind === "company" ? "Company name" : "Name") : null}
      {kind === "company" ? <>{field("email", "Contact email")}{field("cutoff", "Daily cutoff (HH:MM, India time)")}
        <Button title={values.photosEnabled ? "Record photos enabled" : "Record photos disabled"} variant="secondary" onPress={() => set("photosEnabled", !values.photosEnabled)} /></> : null}
      {kind === "site" ? field("address", "Address") : null}
      {kind === "person" ? <>{field("phone", "Phone", true)}{field("email", "Email (optional)")}
        <Copy>Skill (optional)</Copy>
        {["UNSKILLED","SEMI_SKILLED","SKILLED","OPERATOR","DRIVER"].map((skill) =>
          <Button key={skill} title={skill.toLowerCase().replace("_"," ")} variant={values.skill === skill ? "primary" : "secondary"} onPress={() => set("skill", values.skill === skill ? "" : skill)} />)}
        {field("guardianName", "Guardian name (optional)")}{field("guardianPhone", "Guardian phone (optional)", true)}{field("remark", "Notes (optional)")}</> : null}
      {kind === "grant" ? <>{(Object.keys(roleLabels) as Role[]).map((role) =>
        <Button key={role} title={roleLabels[role]} variant={values.role === role ? "primary" : "secondary"}
          onPress={() => setForm({ kind, values: { ...values, role, siteId: role === "owner" || role === "accountant" ? null : defaultSite } })} />)}</> : null}
      {(kind === "person" || kind === "crew" || kind === "material" || kind === "grant") && values.role !== "owner" && !values.id ? <>
        <Copy>Site</Copy>
        {isOwner && (kind === "material" || values.role === "accountant") ? <Button title="Company-wide" variant={!values.siteId ? "primary" : "secondary"} onPress={() => set("siteId", null)} /> : null}
        {activeSites.map((site) => <Button key={site.id} title={site.name} variant={site.id === values.siteId ? "primary" : "secondary"}
          onPress={() => setForm({ kind, values: { ...values, siteId: site.id, members: [], supervisorId: null } })} />)}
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
      <Button title="Save" disabled={action.busy || (kind === "grant" ? !values.role : !String(string("name")).trim())} onPress={() => store(kind, values)} />
      <Button title="Back" variant="secondary" onPress={() => setForm(undefined)} />
    </Screen>;
  }

  return <Screen title="Company admin" eyebrow={workspace.company_name}>
    {feedback}
    {isOwner ? <>
      <Button title="Company settings" onPress={() => setForm({ kind: "company", values: data.company })} />
      <Button title="Add site" variant="secondary" onPress={() => setForm({ kind: "site", values: {} })} />
      {data.sites.map((site) => <Button key={site.id} title={`${site.name}${site.active ? "" : " · Inactive"}`} variant="secondary" onPress={() => setForm({ kind: "site", values: site })} />)}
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
        <Button key={grant.userId} title={`Add role for ${grant.email}`} variant="secondary" onPress={() => setForm({ kind: "grant", values: { userId: grant.userId, siteId: defaultSite } })} />)}
    </> : null}
    {!isOwner ? data.sites.map(({ id,name,address }) => <Button key={id} title="Edit site details" variant="secondary"
      onPress={() => setForm({ kind:"site",values:{ id,name,address } })} />) : null}
    <Button title="Add person" variant="secondary" onPress={() => setForm({ kind: "person", values: { siteId: defaultSite } })} />
    {data.people.map((person) => <Button key={person.id} title={person.name} variant="secondary" onPress={() => setForm({ kind: "person",
      values: { ...person, siteId: person.site_id, guardianName: person.guardian_name, guardianPhone: person.guardian_phone },
    })} />)}
    <Button title="Add crew" variant="secondary" onPress={() => setForm({ kind: "crew", values: { siteId: defaultSite, members: [] } })} />
    {data.crews.map((crew) => <Button key={crew.id} title={crew.name} variant="secondary" onPress={() => setForm({ kind: "crew",
      values: { ...crew, siteId: crew.site_id, supervisorId: crew.supervisor_id },
    })} />)}
    <Button title="Add material" variant="secondary" onPress={() => setForm({ kind: "material", values: { siteId: defaultSite } })} />
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;
}
