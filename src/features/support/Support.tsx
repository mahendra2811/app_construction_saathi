import * as Linking from "expo-linking";
import { useState } from "react";
import { db } from "@/src/infra/supabase";
import { Button, Copy, Field, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";

const pages = [
  { title: "Contact support", url: process.env.EXPO_PUBLIC_SUPPORT_URL },
  { title: "Privacy policy", url: process.env.EXPO_PUBLIC_PRIVACY_URL },
  { title: "Terms of use", url: process.env.EXPO_PUBLIC_TERMS_URL },
  { title: "Account deletion website", url: process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL },
];

function https(value?: string) {
  try { return value && new URL(value).protocol === "https:" ? value : undefined; }
  catch { return undefined; }
}

export function Support({ authenticated, onBack, onDeletion }: { authenticated: boolean; onBack: () => void; onDeletion: () => void }) {
  const action = useAction();
  return <Screen title="Help and privacy">
    <Copy>Account, workspace, and data requests for Construction Saathi.</Copy>
    {pages.flatMap((page) => {
      const url = https(page.url);
      return url ? [<Button key={page.title} title={page.title} variant="secondary" onPress={() => action.run(async () => { await Linking.openURL(url); })} />] : [];
    })}
    {authenticated ? <Button title="Delete account" variant="danger" onPress={onDeletion} /> : null}
    {!pages.some((page) => https(page.url)) ? <Copy>Support and policy links will be available once this environment is configured.</Copy> : null}
    {action.error ? <Copy error>{action.error}</Copy> : null}
    <Button title="Back" variant="secondary" onPress={onBack} />
  </Screen>;
}

export function DeleteAccount({ onBack, onSubmitted }: { onBack: () => void; onSubmitted: (reference: string) => Promise<void> }) {
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [checked, setChecked] = useState(false);
  const action = useAction();
  return <Screen title="Delete account">
    <Copy>Submitting a request ends your access to Construction Saathi. Support will process your personal account data. Some company and audit records may be retained.</Copy>
    <Copy>If you are the only Owner of a company, transfer ownership first.</Copy>
    <Field label="Current password" secureTextEntry autoCapitalize="none" value={password} error={checked&&!password?"Enter your current password.":undefined} onChangeText={(value)=>{action.resetFeedback();setPassword(value);}} />
    <Button title={confirmed ? "Deletion request confirmed" : "I want to request deletion"} variant={confirmed ? "primary" : "secondary"} onPress={() => {action.resetFeedback();setConfirmed(!confirmed);}} />
    {checked&&!confirmed?<Copy error>Confirm that you want to request account deletion.</Copy>:null}
    {action.error ? <Copy error>{action.error}</Copy> : null}
    <Button title={action.busy ? "Submitting…" : "Request account deletion"} disabled={action.busy} variant="danger"
      onPress={() => {setChecked(true);if(!password||!confirmed)return;action.run(async () => {
        const response = await db().functions.invoke<{reference: string}>("account-deletion", { body: { source: "app", password } });
        if (response.error) {
          const body = response.error.context instanceof Response
            ? await response.error.context.json().catch(() => null) as {message?: string} | null : null;
          throw new Error(body?.message ?? "Could not submit your request.");
        }
        if (!response.data?.reference) throw new Error("Could not confirm receipt of the request.");
        setPassword("");
        await onSubmitted(response.data.reference);
      });}} />
    <Button title="Back" variant="secondary" disabled={action.busy} onPress={onBack} />
  </Screen>;
}
