import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { db, queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, SectionLink } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import type { Workspace } from "../foundation/choices";

const pages = [
  { title: "Contact support", url: process.env.EXPO_PUBLIC_SUPPORT_URL },
  { title: "Privacy policy", url: process.env.EXPO_PUBLIC_PRIVACY_URL },
  { title: "Terms of use", url: process.env.EXPO_PUBLIC_TERMS_URL },
  { title: "Account deletion website", url: process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL },
];

function https(value?: string) {
  try {
    return value && new URL(value).protocol === "https:" ? value : undefined;
  } catch {
    return undefined;
  }
}

export function Support({
  workspace,
  onBack,
  onDeletion,
}: {
  workspace?: Workspace;
  onBack: () => void;
  onDeletion?: () => void;
}) {
  const action = useAction();
  const contacts = useQuery({
    queryKey: ["site-contacts", workspace?.grant_id],
    enabled: Boolean(workspace?.site_id),
    queryFn: ({ signal }) =>
      queryRpc<{ id: string; kind: string; label: string; phone: string }[]>(
        "site_contacts_get",
        { p_grant: workspace?.grant_id },
        signal,
      ),
  });
  return (
    <Screen title="Help and privacy" onBack={onBack}>
      {workspace?.site_id ? (
        <Panel title="Site contacts" category="sites">
          {contacts.isPending ? <Copy>Loading site contacts…</Copy> : null}
          {contacts.error ? <Copy error>{contacts.error.message}</Copy> : null}
          {contacts.data?.map((contact) => (
            <SectionLink
              key={contact.id}
              title={contact.label}
              subtitle={`${contact.kind.replaceAll("_", " ")} · ${contact.phone}`}
              category="sites"
              icon="buildings"
              onPress={() =>
                action.run(async () => {
                  await Linking.openURL(`tel:${contact.phone}`);
                })
              }
            />
          ))}
          {contacts.data?.length === 0 ? (
            <EmptyState category="sites" title="No site contacts available" />
          ) : null}
        </Panel>
      ) : null}
      <Panel title="Support and policies">
        {pages.flatMap((page) => {
          const url = https(page.url);
          return url
            ? [
                <SectionLink
                  key={page.title}
                  title={page.title}
                  category="people"
                  icon="globe"
                  onPress={() =>
                    action.run(async () => {
                      await Linking.openURL(url);
                    })
                  }
                />,
              ]
            : [];
        })}
        {!pages.some((page) => https(page.url)) ? (
          <EmptyState
            category="people"
            title="Support links unavailable"
            detail="Try again after the workspace links are configured."
          />
        ) : null}
      </Panel>
      {onDeletion ? (
        <SectionLink
          title="Delete account"
          category="complaints"
          icon="lock-simple"
          onPress={onDeletion}
        />
      ) : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {Constants.expoConfig?.version ? (
        <Copy>Construction Saathi {Constants.expoConfig.version}</Copy>
      ) : null}
    </Screen>
  );
}

export function DeleteAccount({
  onBack,
  onSubmitted,
}: {
  onBack: () => void;
  onSubmitted: (reference: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [checked, setChecked] = useState(false);
  const action = useAction();
  return (
    <Screen
      title="Delete account"
      parent="Help and privacy"
      appearance="form"
      onBack={() => {
        if (!action.busy) onBack();
      }}
    >
      <Panel category="complaints">
        <Copy>
          Submitting a request ends your access to Construction Saathi. Support will process your
          personal account data. Some company and audit records may be retained.
        </Copy>
        <Copy>If you are the only Owner of a company, transfer ownership first.</Copy>
        <Field
          label="Current password"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          error={checked && !password ? "Enter your current password." : undefined}
          onChangeText={(value) => {
            action.resetFeedback();
            setPassword(value);
          }}
        />
        <Button
          title={confirmed ? "Deletion request confirmed" : "I want to request deletion"}
          variant={confirmed ? "primary" : "secondary"}
          onPress={() => {
            action.resetFeedback();
            setConfirmed(!confirmed);
          }}
        />
        {checked && !confirmed ? (
          <Copy error>Confirm that you want to request account deletion.</Copy>
        ) : null}
        {action.error ? <Copy error>{action.error}</Copy> : null}
        <Button
          title={action.busy ? "Submitting…" : "Request account deletion"}
          disabled={action.busy}
          variant="danger"
          onPress={() => {
            setChecked(true);
            if (!password || !confirmed) return;
            action.run(async () => {
              const response = await db().functions.invoke<{ reference: string }>(
                "account-deletion",
                { body: { source: "app", password } },
              );
              if (response.error) {
                const body =
                  response.error.context instanceof Response
                    ? ((await response.error.context.json().catch(() => null)) as {
                        message?: string;
                      } | null)
                    : null;
                throw new Error(body?.message ?? "Could not submit your request.");
              }
              if (!response.data?.reference)
                throw new Error("Could not confirm receipt of the request.");
              setPassword("");
              await onSubmitted(response.data.reference);
            });
          }}
        />
      </Panel>
    </Screen>
  );
}
