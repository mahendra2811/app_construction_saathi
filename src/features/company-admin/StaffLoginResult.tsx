import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import { Share } from "react-native";
import { callFunction } from "@/src/infra/functions";
import { Button, Copy, Screen } from "@/src/ui/primitives";
import { Panel } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";

export type StaffLogin =
  | { status: "created"; name: string; email: string; password: string }
  | { status: "existing"; name: string; email: string };

export const requestStaffLogin = (body: Record<string, unknown>) =>
  callFunction<StaffLogin>(
    "create-staff-login",
    body,
    "Could not create the staff login. Check your connection and try again.",
  );

const playStoreLink =
  (Constants.expoConfig?.extra?.playStoreLink as string | undefined) ??
  "https://play.google.com/store/apps/details?id=com.pooniya.constructionsaathi";

function staffMessage(login: StaffLogin, company: string) {
  const start = [
    `Hello ${login.name}, you have been added to ${company} on Construction Saathi.`,
    `1. Install the app: ${playStoreLink}`,
  ];
  return [
    ...start,
    ...(login.status === "created"
      ? [
          `2. Log in with this email: ${login.email}`,
          `Temporary password: ${login.password}`,
          "3. Create your own new password when the app asks.",
          "The temporary password works for 7 days. Do not share it with anyone.",
        ]
      : [
          `2. Log in with your existing account: ${login.email}`,
          `3. Accept the invitation from ${company}.`,
          "If you cannot see the invitation, open Settings and press Confirm email.",
        ]),
  ].join("\n");
}

/** The only time a temporary password is visible. It is never stored in the app. */
export function StaffLoginResult({
  login,
  company,
  onAnother,
  onDone,
}: {
  login: StaffLogin;
  company: string;
  onAnother?: () => void;
  onDone: () => void;
}) {
  const action = useAction();
  const message = staffMessage(login, company);
  const created = login.status === "created";
  return (
    <Screen
      title={created ? "Staff login ready" : "Invitation ready"}
      parent="Company admin"
      appearance="form"
      onBack={onDone}
    >
      <Panel title={login.name} category="people">
        <Copy>Email · {login.email}</Copy>
        {created ? <Copy>Temporary password · {login.password}</Copy> : null}
      </Panel>
      <Copy>
        {created
          ? "Send these details now. The password is shown only once. They will create their own password when they first log in."
          : "This email already has an account, so no password was created. They can log in as usual and accept your invitation."}
      </Copy>
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      <Button
        title="Share message"
        disabled={action.busy}
        onPress={() =>
          action.run(async () => {
            await Share.share({ message });
          })
        }
      />
      <Button
        title="Copy message"
        variant="secondary"
        disabled={action.busy}
        onPress={() =>
          action.run(async () => {
            await Clipboard.setStringAsync(message, { android: { isSensitive: true } });
            return "Message copied. Paste it in WhatsApp or SMS.";
          })
        }
      />
      {onAnother ? (
        <Button title="Add another person" variant="secondary" onPress={onAnother} />
      ) : null}
      <Button title="Done" variant="text" onPress={onDone} />
    </Screen>
  );
}
