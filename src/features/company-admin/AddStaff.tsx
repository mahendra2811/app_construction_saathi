import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useRef, useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Loading, Screen } from "@/src/ui/primitives";
import { queryRefresh } from "@/src/ui/queryRefresh";
import { useAction } from "@/src/ui/useAction";
import { Choices, SiteField } from "@/src/ui/workflowFields";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";
import { StaffIdentityFields } from "./StaffIdentityFields";
import { requestStaffLogin, StaffLoginResult, type StaffLogin } from "./StaffLoginResult";

export type StaffSeed = {
  personId?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: Role;
  site?: string;
  companyWide?: boolean;
};

const staffRoles: Role[] = ["worker", "driver", "supervisor", "site_manager", "accountant"];

function blank(seed?: StaffSeed) {
  return {
    name: seed?.name ?? "",
    email: seed?.email ?? "",
    phone: seed?.phone ?? "",
    role: seed?.role ?? ("worker" as Role),
    site: seed?.site,
    companyWide: seed?.companyWide ?? true,
  };
}

/** Owner adds a person and receives a temporary password to pass on. */
export function AddStaff({
  account,
  workspace,
  seed,
  onBack,
}: {
  account: string;
  workspace: Workspace;
  seed?: StaffSeed;
  onBack: () => void;
}) {
  const cache = useQueryClient();
  const action = useAction();
  const [personId, setPersonId] = useState(seed?.personId);
  const [baseline, setBaseline] = useState(() => blank(seed));
  const [form, setForm] = useState(baseline);
  const [checked, setChecked] = useState(false);
  const [login, setLogin] = useState<StaffLogin>();
  // One id per form, so a retry after a lost reply cannot add the person twice.
  const operation = useRef(Crypto.randomUUID());
  const sites = useQuery({
    queryKey: ["invite-sites", account, workspace.grant_id],
    queryFn: ({ signal }) =>
      queryRpc<{ id: string; name: string }[]>(
        "invite_sites",
        { p_grant: workspace.grant_id },
        signal,
      ),
  });
  const change = (next: Partial<typeof form>) => {
    action.resetFeedback();
    setForm((current) => ({ ...current, ...next }));
  };
  const siteId = sites.data?.some((item) => item.id === form.site)
    ? form.site
    : sites.data?.length === 1
      ? sites.data[0]?.id
      : undefined;
  const email = form.email.trim().toLowerCase();
  const phone = form.phone.replace(/[\s()-]/g, "");
  const errors = {
    name:
      form.name.trim() && form.name.trim().length <= 120
        ? undefined
        : "Enter a name of up to 120 characters.",
    email:
      email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? undefined
        : "Enter a valid email address.",
    phone: /^\+?[0-9]{8,15}$/.test(phone) ? undefined : "Enter a valid phone number.",
    site: siteId ? undefined : "Choose a site.",
  };
  const unsaved =
    form.name !== baseline.name ||
    form.email !== baseline.email ||
    form.phone !== baseline.phone ||
    form.role !== baseline.role ||
    form.site !== baseline.site ||
    form.companyWide !== baseline.companyWide;

  if (login)
    return (
      <StaffLoginResult
        login={login}
        company={workspace.company_name}
        onDone={onBack}
        onAnother={() => {
          const empty = blank();
          setPersonId(undefined);
          setBaseline(empty);
          setForm(empty);
          setChecked(false);
          setLogin(undefined);
          operation.current = Crypto.randomUUID();
        }}
      />
    );

  return (
    <Screen
      title="Add staff"
      parent="Company admin"
      appearance="form"
      unsaved={unsaved}
      navigationDisabled={action.busy}
      refresh={queryRefresh(sites)}
      onBack={onBack}
    >
      <Copy>
        The app creates a temporary password. Send it to this person. They create their own password
        when they first log in.
      </Copy>
      <StaffIdentityFields
        name={form.name}
        email={form.email}
        phone={form.phone}
        disabled={action.busy}
        errors={checked ? errors : undefined}
        onChange={(field, value) => change({ [field]: value })}
      />
      <Choices
        title="Role"
        items={staffRoles.map((role) => ({ id: role, name: roleLabels[role] }))}
        value={form.role}
        dropdown
        onChange={(role) => change({ role: role as Role })}
      />
      {sites.isPending ? <Loading label="Loading company sites" /> : null}
      {sites.error ? (
        <>
          <Copy error>Could not load company sites. Please try again.</Copy>
          <Button
            title="Retry loading sites"
            variant="secondary"
            busy={sites.isFetching}
            onPress={() => void sites.refetch()}
          />
        </>
      ) : null}
      {sites.data?.length === 0 ? (
        <Copy error>Add an active site first. Then add your staff.</Copy>
      ) : null}
      {sites.data?.length ? (
        <SiteField
          items={sites.data}
          value={siteId}
          error={checked ? errors.site : undefined}
          onChange={(site) => {
            // SiteField also reports a single site by itself. That is not an edit.
            if (sites.data.length > 1) change({ site });
          }}
        />
      ) : null}
      {form.role === "accountant" ? (
        <Choices
          title="Access"
          items={[
            { id: "company", name: "All sites" },
            { id: "site", name: "This site only" },
          ]}
          value={form.companyWide ? "company" : "site"}
          onChange={(value) => change({ companyWide: value === "company" })}
        />
      ) : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
      <Button
        title="Create login"
        busy={action.busy}
        disabled={action.busy || !sites.data?.length}
        onPress={() => {
          setChecked(true);
          if (Object.values(errors).some(Boolean)) return;
          action.run(async () => {
            const created = await requestStaffLogin({
              grant: workspace.grant_id,
              operation: operation.current,
              personId,
              name: form.name.trim(),
              email,
              phone,
              role: form.role,
              workSite: siteId,
              site: form.role === "accountant" && form.companyWide ? null : siteId,
            });
            setLogin(created);
            for (const area of ["company-admin", "staff-logins", "outgoing-company-invites"])
              void cache.invalidateQueries({ queryKey: [area, account] });
          });
        }}
      />
    </Screen>
  );
}
