import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, RecordRow, SectionLink } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";
import { FormPolicySettings } from "./FormPolicySettings";
import { SiteContactsSettings } from "./SiteContactsSettings";
import { FormConfigurationSettings } from "./FormConfigurationSettings";
import { StaffIdentityFields } from "./StaffIdentityFields";
import { requestStaffLogin, StaffLoginResult, type StaffLogin } from "./StaffLoginResult";
import type { StaffSeed } from "./AddStaff";
import { Choices, MultiChoices, dateError, option } from "@/src/ui/workflowFields";
import { moneyAmountError, rupees, toPaise } from "../money/paise";

type Site = {
  id: string;
  name: string;
  address: string | null;
  active: boolean;
  code?: string | null;
  weeklyOff?: number[];
  startDate?: string | null;
  expectedEndDate?: string | null;
  budgetPaise?: string | null;
};
type Person = {
  id: string;
  site_id: string;
  name: string;
  phone: string;
  email: string | null;
  skill: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  remark: string | null;
  reference?: string | null;
  user_id: string | null;
  active: boolean;
};
type Crew = {
  id: string;
  site_id: string;
  name: string;
  supervisor_id: string | null;
  members: string[];
  active: boolean;
};
type Grant = {
  id: string;
  email: string;
  role: Role;
  active: boolean;
  siteId: string | null;
  userId: string;
};
type Invite = {
  id: string;
  email: string;
  role: Role;
  expired: boolean;
  siteId: string | null;
};
type ManagedLogin = {
  user_id: string;
  email: string;
  name: string;
  must_change: boolean;
  expired: boolean;
};
type Snapshot = {
  company: { name: string; email: string | null; cutoff: string };
  sites: Site[];
  people: Person[];
  crews: Crew[];
  grants: Grant[];
  invites: Invite[];
};
type Form = {
  kind: "company" | "site" | "person" | "crew" | "material" | "grant";
  values: Record<string, unknown>;
  initialValues?: Record<string, unknown>;
};

export function CompanyAdmin({
  account,
  workspace,
  onBack,
  onInvite,
}: {
  account: string;
  workspace: Workspace;
  onBack: () => void;
  onInvite: (seed?: StaffSeed) => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [form, setForm] = useState<Form>();
  const [section, setSection] = useState<"sites" | "members" | "crews" | "accounts">();
  const [editingPolicy, setEditingPolicy] = useState(false);
  const [editingContacts, setEditingContacts] = useState(false);
  const [editingForms, setEditingForms] = useState(false);
  const [checked, setChecked] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [memberOperation, setMemberOperation] = useState<string>();
  const [review, setReview] = useState<{ action: string; id: string; title: string }>();
  const isOwner = workspace.role === "owner";
  const key = ["company-admin", account, workspace.grant_id];
  const snapshot = useQuery({
    queryKey: key,
    queryFn: ({ signal }) =>
      queryRpc<Snapshot>("company_admin_snapshot", { p_grant: workspace.grant_id }, signal),
  });
  // Logins this Owner may still give a new temporary password.
  const logins = useQuery({
    queryKey: ["staff-logins", account, workspace.grant_id],
    enabled: isOwner && section === "accounts",
    queryFn: ({ signal }) =>
      queryRpc<ManagedLogin[]>("staff_logins", { p_grant: workspace.grant_id }, signal),
  });
  const [resetting, setResetting] = useState<ManagedLogin>();
  const [issued, setIssued] = useState<StaffLogin>();
  const memberId = form?.kind === "person" ? form.values.id : undefined;
  const pay = useQuery({
    queryKey: ["member-pay", account, workspace.grant_id, memberId],
    enabled: typeof memberId === "string" && showMore,
    queryFn: ({ signal }) =>
      queryRpc<
        { id: string; period: string; amountPaise: string; ownerOnly: boolean; date: string }[]
      >("member_pay_history", { p_grant: workspace.grant_id, p_person: memberId }, signal),
  });

  const feedback = (
    <>
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      {action.busy ? <Loading /> : null}
    </>
  );
  if (!snapshot.data)
    return (
      <Screen title="Company admin" onBack={onBack} refresh={queryRefresh(snapshot)}>
        {snapshot.error ? (
          <Copy error>{snapshot.error.message}</Copy>
        ) : snapshot.isPaused ? (
          <Copy>Reconnect to load company administration.</Copy>
        ) : (
          <Loading label="Loading company administration" skeleton />
        )}
      </Screen>
    );

  const data = snapshot.data;
  const activeSites = data.sites.filter((item) => item.active);
  const defaultSite =
    workspace.site_id ?? (activeSites.length === 1 ? activeSites[0]?.id : undefined);

  if (editingPolicy)
    return (
      <FormPolicySettings
        account={account}
        workspace={workspace}
        onBack={() => setEditingPolicy(false)}
      />
    );
  if (editingContacts)
    return <SiteContactsSettings workspace={workspace} onBack={() => setEditingContacts(false)} />;
  if (editingForms)
    return (
      <FormConfigurationSettings workspace={workspace} onBack={() => setEditingForms(false)} />
    );

  function start(next: Form) {
    action.resetFeedback();
    setChecked(false);
    setShowMore(false);
    setMemberOperation(next.kind === "person" ? Crypto.randomUUID() : undefined);
    setForm({ ...next, initialValues: next.values });
  }

  function store(kind: string, values: Record<string, unknown>) {
    action.run(async () => {
      if (kind === "person")
        await queryRpc("save_member_form", {
          p_grant: workspace.grant_id,
          p_operation: memberOperation,
          p_data: values,
        });
      else
        await queryRpc("company_admin_save", {
          p_grant: workspace.grant_id,
          p_action: kind,
          p_data: values,
        });
      await Promise.all(
        [
          "company-admin",
          "member-pay",
          "workspaces",
          "home",
          "field-bootstrap",
          "fleet",
          "money",
          "report-sites",
        ].map((area) =>
          cache.invalidateQueries({ queryKey: area === "report-sites" ? [area] : [area, account] }),
        ),
      );
      setForm(undefined);
      setReview(undefined);
      return "Saved.";
    });
  }

  if (issued)
    return (
      <StaffLoginResult
        login={issued}
        company={workspace.company_name}
        onDone={() => setIssued(undefined)}
      />
    );
  if (resetting)
    return (
      <Screen
        title="New temporary password"
        appearance="form"
        parent="Company admin"
        navigationDisabled={action.busy}
        onBack={() => setResetting(undefined)}
      >
        <Copy>
          {resetting.name} · {resetting.email}
        </Copy>
        <Copy>
          Their current password will stop working. They must create a new one before they can open
          the company again.
        </Copy>
        {feedback}
        <Button
          title="Create new password"
          disabled={action.busy}
          onPress={() =>
            action.run(async () => {
              const login = await requestStaffLogin({
                grant: workspace.grant_id,
                resetUser: resetting.user_id,
              });
              setIssued(login);
              setResetting(undefined);
              void cache.invalidateQueries({ queryKey: ["staff-logins", account] });
            })
          }
        />
      </Screen>
    );

  if (review)
    return (
      <Screen
        title={review.title}
        appearance="form"
        parent="Company admin"
        onBack={() => {
          if (!action.busy) setReview(undefined);
        }}
      >
        <Copy>This change takes effect immediately.</Copy>
        {feedback}
        <Button
          title="Confirm"
          variant="danger"
          disabled={action.busy}
          onPress={() => store(review.action, { id: review.id })}
        />
      </Screen>
    );

  if (form) {
    const { kind, values } = form;
    const string = (key: string) => (typeof values[key] === "string" ? values[key] : "");
    const set = (key: string, value: unknown) => {
      action.resetFeedback();
      setForm({ kind, values: { ...values, [key]: value }, initialValues: form.initialValues });
    };
    const existingPerson =
      kind === "person" ? data.people.find((person) => person.id === values.id) : undefined;
    const savedPhones = {
      phone: existingPerson?.phone,
      guardianPhone: existingPerson?.guardian_phone,
    };
    const phoneNumber = (key: keyof typeof savedPhones) => {
      const raw = string(key).trim();
      if (raw === savedPhones[key]) return raw;
      if (!/^\+?[\d\s()-]*$/.test(raw)) return raw;
      const digits = raw.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
      if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
      return digits;
    };
    const validPhone = (key: keyof typeof savedPhones) =>
      /^\d{10}$/.test(phoneNumber(key)) ||
      (phoneNumber(key) === savedPhones[key] && /^\+?\d{8,15}$/.test(phoneNumber(key)));
    const maxName = kind === "person" || kind === "material" ? 120 : 100;
    const minName = kind === "company" || kind === "site" ? 2 : 1;
    const startDate = string("startDate").trim();
    const endDate = string("expectedEndDate").trim();
    const budget = string("budget").trim();
    const days = Array.isArray(values.weeklyOff) ? (values.weeklyOff as number[]) : [];
    const errors: Record<string, string | undefined> = {
      name:
        kind !== "grant" &&
        (string("name").trim().length < minName || string("name").trim().length > maxName)
          ? `Enter a name with ${minName} to ${maxName} characters.`
          : undefined,
      phone:
        kind === "person" && !validPhone("phone") ? "Enter a 10-digit mobile number." : undefined,
      guardianPhone:
        kind === "person" && string("guardianPhone").trim() && !validPhone("guardianPhone")
          ? "Enter a 10-digit guardian mobile number."
          : undefined,
      guardianName:
        kind === "person" && string("guardianName").trim().length > 120
          ? "Keep the guardian name to 120 characters."
          : undefined,
      email:
        kind === "person" && !string("email").trim()
          ? "Enter an email address."
          : ["person", "company"].includes(kind) &&
              string("email").trim() &&
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(string("email").trim())
            ? "Enter a valid email address."
            : undefined,
      remark:
        kind === "person" && string("remark").trim().length > 200
          ? "Keep notes to 200 characters."
          : undefined,
      reference:
        kind === "person" && string("reference").trim().length > 200
          ? "Keep the reference to 200 characters."
          : undefined,
      payAmount:
        kind === "person" && (string("payAmount").trim() || string("payPeriod"))
          ? moneyAmountError(string("payAmount"))
          : undefined,
      payPeriod:
        kind === "person" && string("payAmount").trim() && !string("payPeriod")
          ? "Choose a pay period."
          : undefined,
      cutoff:
        kind === "company" &&
        string("cutoff") &&
        !/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(string("cutoff"))
          ? "Enter an India time in 24-hour format, such as 20:00."
          : undefined,
      role: kind === "grant" && !values.role ? "Choose a workspace role." : undefined,
      site:
        (kind === "person" ||
          kind === "crew" ||
          (kind === "grant" &&
            Boolean(values.role) &&
            values.role !== "owner" &&
            values.role !== "accountant")) &&
        !values.siteId
          ? "Choose a site."
          : undefined,
      unit: kind === "material" && !values.unit ? "Choose a unit." : undefined,
      code:
        kind === "site" && string("code").trim().length > 40
          ? "Keep the site code to 40 characters."
          : undefined,
      startDate: kind === "site" && startDate ? dateError(startDate) : undefined,
      expectedEndDate:
        kind === "site" && endDate
          ? (dateError(endDate) ??
            (startDate && endDate < startDate
              ? "Choose an end date on or after the start date."
              : undefined))
          : undefined,
      budget:
        kind === "site" && budget && !/^\d{1,13}(\.\d{1,2})?$/.test(budget)
          ? "Enter rupees with up to two decimal places."
          : undefined,
    };
    const field = (key: string, label: string, phone = false) => (
      <Field
        label={label}
        keyboardType={phone ? "phone-pad" : key === "email" ? "email-address" : "default"}
        value={String(string(key))}
        onChangeText={(value) => set(key, value)}
        error={checked ? errors[key] : undefined}
      />
    );
    const members = Array.isArray(values.members) ? (values.members as string[]) : [];
    const crewPeople = data.people.filter(
      (person) => person.active && person.site_id === values.siteId,
    );
    const saveAction = (
      <Button
        title="Save"
        disabled={action.busy}
        onPress={() => {
          setChecked(true);
          if (
            errors.guardianPhone ||
            errors.guardianName ||
            errors.remark ||
            errors.reference ||
            errors.payAmount ||
            errors.payPeriod ||
            errors.code ||
            errors.startDate ||
            errors.expectedEndDate ||
            errors.budget
          )
            setShowMore(true);
          if (Object.values(errors).some(Boolean)) return;
          const hasPay = kind === "person" && Boolean(string("payAmount").trim());
          if (kind === "person")
            store(kind, {
              ...values,
              phone: phoneNumber("phone"),
              guardianPhone: phoneNumber("guardianPhone"),
              payAmountPaise: hasPay ? toPaise(String(string("payAmount"))) : undefined,
              ownerOnly: hasPay && isOwner && Boolean(values.ownerOnly),
            });
          else if (kind === "site" && isOwner)
            store(kind, {
              ...values,
              code: string("code").trim(),
              weeklyOff: days,
              startDate,
              expectedEndDate: endDate,
              budgetPaise: budget ? (Number(budget) === 0 ? "0" : toPaise(budget)) : null,
            });
          else store(kind, values);
        }}
      />
    );
    return (
      <Screen
        title={
          {
            company: "Company settings",
            site: "Site details",
            person: "Person details",
            crew: "Crew details",
            material: "New material",
            grant: "Add workspace role",
          }[kind]
        }
        appearance="form"
        unsaved={JSON.stringify(values) !== JSON.stringify(form.initialValues ?? values)}
        parent="Company admin"
        onBack={() => {
          if (!action.busy) {
            setForm(undefined);
            action.resetFeedback();
          }
        }}
        footer={saveAction}
      >
        <Panel category={kind === "site" ? "sites" : kind === "material" ? "materials" : "people"}>
          {kind !== "grant" ? field("name", kind === "company" ? "Company name" : "Name") : null}
          {kind === "company" ? (
            <>
              {field("email", "Contact email")}
              {field("cutoff", "Daily cutoff (HH:MM, India time)")}
            </>
          ) : null}
          {kind === "site" ? (
            <>
              {field("address", "Address")}
              {isOwner ? (
                <>
                  <Button
                    title={showMore ? "Hide project details" : "Show project details"}
                    variant="secondary"
                    onPress={() => setShowMore(!showMore)}
                  />
                  {showMore ? (
                    <>
                      {field("code", "Site code (optional)")}
                      {field("startDate", "Project start (YYYY-MM-DD)")}
                      {field("expectedEndDate", "Expected finish (YYYY-MM-DD)")}
                      <Field
                        label="Project budget (optional, ₹)"
                        keyboardType="decimal-pad"
                        value={string("budget")}
                        onChangeText={(value) => set("budget", value)}
                        error={checked ? errors.budget : undefined}
                      />
                      <Copy>Weekly days off</Copy>
                      {[
                        "Sunday",
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                      ].map((day, index) => (
                        <Button
                          key={day}
                          title={day}
                          variant={days.includes(index) ? "primary" : "secondary"}
                          onPress={() =>
                            set(
                              "weeklyOff",
                              days.includes(index)
                                ? days.filter((value) => value !== index)
                                : [...days, index],
                            )
                          }
                        />
                      ))}
                    </>
                  ) : null}
                </>
              ) : null}
            </>
          ) : null}
          {kind === "person" ? (
            <>
              <StaffIdentityFields
                name={string("name")}
                email={string("email")}
                phone={string("phone")}
                skill={string("skill")}
                disabled={action.busy}
                errors={
                  checked
                    ? { name: errors.name, email: errors.email, phone: errors.phone }
                    : undefined
                }
                onChange={(key, value) => set(key, value)}
              />
              <Button
                title={showMore ? "Hide optional details" : "Show optional details"}
                variant="secondary"
                onPress={() => setShowMore(!showMore)}
              />
              {showMore ? (
                <>
                  {field("guardianName", "Guardian name (optional)")}
                  {field("guardianPhone", "Guardian phone (optional)", true)}
                  {field("remark", "Notes (optional)")}
                  {field("reference", "Reference (optional)")}
                  <Choices
                    title="Add to crew (optional)"
                    items={[
                      option("", "No crew"),
                      ...data.crews.filter((crew) => crew.active && crew.site_id === values.siteId),
                    ]}
                    value={String(string("crewId"))}
                    onChange={(value) => set("crewId", value)}
                  />
                  <Field
                    label="Pay amount (optional, ₹)"
                    keyboardType="decimal-pad"
                    value={String(string("payAmount"))}
                    onChangeText={(value) => set("payAmount", value)}
                    error={checked ? errors.payAmount : undefined}
                  />
                  <Choices
                    title="Pay period"
                    items={[
                      option("", "None"),
                      option("DAILY", "Daily"),
                      option("MONTHLY", "Monthly"),
                      option("YEARLY", "Yearly"),
                    ]}
                    value={String(string("payPeriod"))}
                    error={checked ? errors.payPeriod : undefined}
                    onChange={(value) => set("payPeriod", value)}
                  />
                  {isOwner && string("payPeriod") ? (
                    <Button
                      title={values.ownerOnly ? "Owner-only pay" : "Visible to site management"}
                      variant="secondary"
                      onPress={() => set("ownerOnly", !values.ownerOnly)}
                    />
                  ) : null}
                  {pay.error ? <Copy error>{pay.error.message}</Copy> : null}
                  {pay.data?.map((item) => (
                    <Copy key={item.id}>
                      {item.date} · {rupees(item.amountPaise)} · {item.period.toLowerCase()}
                      {item.ownerOnly ? " · Owner only" : ""}
                    </Copy>
                  ))}
                </>
              ) : null}
            </>
          ) : null}
          {kind === "grant" ? (
            <Choices
              title="Workspace role"
              items={(Object.keys(roleLabels) as Role[]).map((role) =>
                option(role, roleLabels[role]),
              )}
              value={String(values.role ?? "")}
              error={checked ? errors.role : undefined}
              onChange={(value) => {
                const role = value as Role;
                action.resetFeedback();
                setForm({
                  kind,
                  initialValues: form.initialValues,
                  values: {
                    ...values,
                    role,
                    siteId: role === "owner" || role === "accountant" ? null : defaultSite,
                  },
                });
              }}
            />
          ) : null}
          {(kind === "person" || kind === "crew" || kind === "material" || kind === "grant") &&
          values.role !== "owner" &&
          !values.id ? (
            <>
              <Choices
                title="Site"
                items={[
                  ...(isOwner && (kind === "material" || values.role === "accountant")
                    ? [option("", "Company-wide")]
                    : []),
                  ...activeSites.map((site) => option(site.id, site.name)),
                ]}
                value={String(values.siteId ?? "")}
                error={checked ? errors.site : undefined}
                onChange={(value) => {
                  action.resetFeedback();
                  setForm({
                    kind,
                    initialValues: form.initialValues,
                    values: {
                      ...values,
                      siteId: value || null,
                      members: [],
                      supervisorId: null,
                      crewId: "",
                    },
                  });
                }}
              />
            </>
          ) : null}
          {kind === "person" && isOwner && typeof values.id === "string" && values.active ? (
            <>
              <Choices
                title="Linked login"
                items={[
                  option("", "No linked login"),
                  ...[
                    ...new Map(
                      data.grants
                        .filter(
                          (grant) =>
                            grant.active && (!grant.siteId || grant.siteId === values.siteId),
                        )
                        .map((grant) => [grant.userId, grant]),
                    ).values(),
                  ].map((grant) => option(grant.userId, grant.email)),
                ]}
                value={String(values.user_id ?? "")}
                onChange={(userId) =>
                  action.run(async () => {
                    await queryRpc("set_person_login", {
                      p_grant: workspace.grant_id,
                      p_person: values.id,
                      p_user: userId || null,
                    });
                    await cache.invalidateQueries({ queryKey: key });
                    set("user_id", userId || null);
                    return userId ? "Login linked." : "Login unlinked.";
                  })
                }
              />
            </>
          ) : null}
          {kind === "crew" ? (
            <>
              <Choices
                title="Crew supervisor"
                items={[
                  option("", "No supervisor"),
                  ...crewPeople.map((person) => option(person.id, person.name)),
                ]}
                value={String(values.supervisorId ?? "")}
                onChange={(supervisorId) =>
                  setForm({
                    kind,
                    initialValues: form.initialValues,
                    values: {
                      ...values,
                      supervisorId: supervisorId || null,
                      members:
                        supervisorId && !members.includes(supervisorId)
                          ? [...members, supervisorId]
                          : members,
                    },
                  })
                }
              />
              <MultiChoices
                title="Crew members"
                items={crewPeople.map((person) => option(person.id, person.name))}
                values={members}
                onChange={(selectedMembers) =>
                  setForm({
                    kind,
                    initialValues: form.initialValues,
                    values: {
                      ...values,
                      members: selectedMembers,
                      supervisorId:
                        typeof values.supervisorId === "string" &&
                        selectedMembers.includes(values.supervisorId)
                          ? values.supervisorId
                          : null,
                    },
                  })
                }
              />
            </>
          ) : null}
          {kind === "material" ? (
            <Choices
              title="Unit"
              items={["BAG", "KG", "CFT", "NOS", "MT", "LITRE"].map((unit) => option(unit, unit))}
              value={String(values.unit ?? "")}
              error={checked ? errors.unit : undefined}
              dropdown
              onChange={(value) => set("unit", value)}
            />
          ) : null}
          {values.id && typeof values.active === "boolean" ? (
            <Button
              title={values.active ? "Active" : "Inactive"}
              variant="secondary"
              onPress={() => set("active", !values.active)}
            />
          ) : null}
          {feedback}
        </Panel>
      </Screen>
    );
  }

  const titles = { sites: "Sites", members: "People", crews: "Crews", accounts: "Staff access" };
  return (
    <Screen
      title={section ? titles[section] : "Company admin"}
      refresh={queryRefresh(snapshot)}
      eyebrow={workspace.company_name}
      parent={section ? "Company admin" : undefined}
      onBack={section ? () => setSection(undefined) : onBack}
    >
      {feedback}
      {snapshot.error ? <Copy error>{snapshot.error.message}</Copy> : null}
      {!section ? (
        <Panel>
          {isOwner ? (
            <SectionLink
              title="Company settings"
              category="sites"
              icon="gear"
              onPress={() => start({ kind: "company", values: data.company })}
            />
          ) : null}
          <SectionLink
            title={isOwner ? "Expense defaults" : "Settings"}
            category="money"
            icon="sliders-horizontal"
            onPress={() => setEditingPolicy(true)}
          />
          {!isOwner ? (
            <SectionLink
              title="Form configuration"
              category="sites"
              icon="sliders-horizontal"
              onPress={() => setEditingForms(true)}
            />
          ) : null}
          {!isOwner ? (
            <SectionLink
              title="Emergency contacts"
              category="sites"
              icon="buildings"
              onPress={() => setEditingContacts(true)}
            />
          ) : null}
          <SectionLink
            title="Sites"
            subtitle={`${data.sites.length} sites`}
            category="sites"
            onPress={() => setSection("sites")}
          />
          <SectionLink
            title="People"
            subtitle={`${data.people.length} members`}
            category="people"
            onPress={() => setSection("members")}
          />
          <SectionLink
            title="Crews"
            subtitle={`${data.crews.length} crews`}
            category="people"
            icon="identification-card"
            onPress={() => setSection("crews")}
          />
          {isOwner ? (
            <SectionLink
              title="Staff access"
              subtitle="Logins, passwords and workspace roles"
              category="people"
              icon="lock-simple"
              onPress={() => setSection("accounts")}
            />
          ) : null}
          <SectionLink
            title="Add material"
            category="materials"
            onPress={() => start({ kind: "material", values: { siteId: defaultSite } })}
          />
        </Panel>
      ) : null}
      {section === "sites" ? (
        <>
          {isOwner ? (
            <Button
              title="Add site"
              icon="plus"
              onPress={() => start({ kind: "site", values: {} })}
            />
          ) : null}
          <Panel>
            {!data.sites.length ? <EmptyState category="sites" title="No sites yet" /> : null}
            {data.sites.map((site) => (
              <RecordRow
                key={site.id}
                title={site.name}
                subtitle={site.address ?? undefined}
                status={site.active ? "Active" : "Inactive"}
                category="sites"
                onPress={() =>
                  start({
                    kind: "site",
                    values: isOwner
                      ? {
                          ...site,
                          budget:
                            site.budgetPaise == null
                              ? ""
                              : rupees(site.budgetPaise).replace(/[₹,]/g, ""),
                        }
                      : { id: site.id, name: site.name, address: site.address },
                  })
                }
              />
            ))}
          </Panel>
        </>
      ) : null}
      {section === "members" ? (
        <>
          <Button
            title={isOwner ? "Add staff" : "Add person"}
            icon="plus"
            onPress={() =>
              isOwner ? onInvite() : start({ kind: "person", values: { siteId: defaultSite } })
            }
          />
          <Panel>
            {!data.people.length ? <EmptyState category="people" title="No members yet" /> : null}
            {data.people.map((person) => (
              <RecordRow
                key={person.id}
                title={person.name}
                subtitle={[person.phone, person.email].filter(Boolean).join(" · ")}
                category="people"
                status={person.active ? "Active" : "Inactive"}
                onPress={() =>
                  // Someone without a login needs one; everyone else opens for editing.
                  isOwner && !person.user_id
                    ? onInvite({
                        personId: person.id,
                        name: person.name,
                        email: person.email ?? undefined,
                        phone: person.phone,
                        site: person.site_id,
                      })
                    : start({
                        kind: "person",
                        values: {
                          ...person,
                          siteId: person.site_id,
                          guardianName: person.guardian_name,
                          guardianPhone: person.guardian_phone,
                        },
                      })
                }
              />
            ))}
          </Panel>
        </>
      ) : null}
      {section === "crews" ? (
        <>
          <Button
            title="Add crew"
            icon="plus"
            onPress={() => start({ kind: "crew", values: { siteId: defaultSite, members: [] } })}
          />
          <Panel>
            {!data.crews.length ? <EmptyState category="people" title="No crews yet" /> : null}
            {data.crews.map((crew) => (
              <RecordRow
                key={crew.id}
                title={crew.name}
                subtitle={`${crew.members.length} members`}
                category="people"
                status={crew.active ? "Active" : "Inactive"}
                onPress={() =>
                  start({
                    kind: "crew",
                    values: { ...crew, siteId: crew.site_id, supervisorId: crew.supervisor_id },
                  })
                }
              />
            ))}
          </Panel>
        </>
      ) : null}
      {section === "accounts" && isOwner ? (
        <>
          <Button title="Add staff" icon="users" onPress={() => onInvite()} />
          <Panel title="Waiting to join">
            {!data.invites.length ? (
              <EmptyState category="people" title="Nobody is waiting" />
            ) : null}
            {data.invites.map((invite) => (
              <Panel key={invite.id}>
                <RecordRow
                  title={invite.email}
                  subtitle={roleLabels[invite.role]}
                  status={invite.expired ? "Expired" : "Not joined yet"}
                  category="people"
                  icon="envelope"
                />
                <Button
                  title="Send details again"
                  variant="secondary"
                  onPress={() => {
                    const person = data.people.find(
                      (candidate) => candidate.email?.toLowerCase() === invite.email.toLowerCase(),
                    );
                    onInvite({
                      personId: person?.id,
                      name: person?.name,
                      email: invite.email,
                      phone: person?.phone,
                      role: invite.role,
                      site: invite.siteId ?? person?.site_id,
                      companyWide: invite.siteId === null,
                    });
                  }}
                />
                <Button
                  title="Cancel access"
                  variant="secondary"
                  onPress={() =>
                    setReview({
                      action: "revoke_invite",
                      id: invite.id,
                      title: `Cancel access for ${invite.email}?`,
                    })
                  }
                />
              </Panel>
            ))}
          </Panel>
          <Panel title="Passwords">
            <Copy>
              You can give a new temporary password until the person confirms their email. After
              that, they use Forgot password.
            </Copy>
            {logins.isPending ? <Loading label="Loading staff logins" /> : null}
            {logins.error ? (
              <>
                <Copy error>Could not load staff logins.</Copy>
                <Button
                  title="Retry"
                  variant="secondary"
                  busy={logins.isFetching}
                  onPress={() => void logins.refetch()}
                />
              </>
            ) : null}
            {logins.data?.length === 0 ? (
              <EmptyState category="people" title="No passwords to manage" />
            ) : null}
            {logins.data?.map((login) => (
              <Panel key={login.user_id}>
                <RecordRow
                  title={login.name}
                  subtitle={login.email}
                  status={
                    login.expired
                      ? "Password expired"
                      : login.must_change
                        ? "Not logged in yet"
                        : "Password set"
                  }
                  category="people"
                />
                <Button
                  title="New temporary password"
                  variant="secondary"
                  onPress={() => {
                    action.resetFeedback();
                    setResetting(login);
                  }}
                />
              </Panel>
            ))}
          </Panel>
          <Panel title="Workspace roles">
            {data.grants.map((grant) => (
              <RecordRow
                key={grant.id}
                title={grant.email}
                subtitle={roleLabels[grant.role]}
                category="people"
                status={grant.active ? "Active" : "Disabled"}
                onPress={
                  grant.active
                    ? () =>
                        setReview({
                          action: "disable_grant",
                          id: grant.id,
                          title: `Remove ${roleLabels[grant.role]} access?`,
                        })
                    : undefined
                }
              />
            ))}
            {[...new Map(data.grants.map((grant) => [grant.userId, grant])).values()].map(
              (grant) => (
                <Button
                  key={grant.userId}
                  title={`Add role for ${grant.email}`}
                  variant="secondary"
                  onPress={() =>
                    start({ kind: "grant", values: { userId: grant.userId, siteId: defaultSite } })
                  }
                />
              ),
            )}
          </Panel>
        </>
      ) : null}
    </Screen>
  );
}
