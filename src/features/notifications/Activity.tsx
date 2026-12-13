import { useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationLink } from "@/src/infra/appLinks";
import { useState } from "react";
import { Image, Share } from "react-native";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Loading, Screen } from "@/src/ui/primitives";
import { ViewProof } from "@/src/ui/ViewProof";
import { EmptyState, Panel, RecordRow } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import type { Workspace } from "../foundation/choices";
import { rupees } from "../money/paise";

type Notice = { id: string; message: string; read_at: string | null };
type Detail = { message: string; kind: string; number?: number; date: string; status: string; text?: string; resolution?: string;
  amountPaise?: string; litres?: number; recordId?: string; photos: string[] };
type Props = { account: string; workspace: Workspace; onBack: () => void; initialNotice?: string };

export function Activity({ account, workspace, onBack, initialNotice }: Props) {
  const { grant_id: grant, company_name: company } = workspace;
  const [selected, setSelected] = useState(initialNotice);
  const [photo, setPhoto] = useState<string>();
  const action = useAction();
  const cache = useQueryClient();
  const key = ["notices", account, grant];
  const notices = useQuery({
    queryKey: key, enabled: !selected,
    queryFn: ({ signal }) => queryRpc<Notice[]>("field_notifications", { p_grant: grant }, signal),
  });
  const detail = useQuery({
    queryKey: ["notice-detail", account, grant, selected], enabled: Boolean(selected),
    queryFn: async ({ signal }) => {
      const data = await queryRpc<Detail>("open_notice", { p_grant: grant, p_notice: selected }, signal);
      void cache.invalidateQueries({ queryKey: key });
      void cache.invalidateQueries({ queryKey: ["home", account, grant] });
      return data;
    },
  });

  if (selected) {
    const item = detail.data;
    return <Screen title={item?.message??"Notification"} parent="Notifications" onBack={()=>{setSelected(undefined);setPhoto(undefined);}}>
      <Panel>
      {detail.isPending ? <Loading /> : null}
      {detail.error ? <Copy error>{detail.error.message}</Copy> : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
      {item ? <>
        <Copy>{item.date} · {item.status.toLowerCase()}{item.number ? ` · #${item.number}` : ""}</Copy>
        {item.amountPaise ? <Copy>{rupees(item.amountPaise)}</Copy> : null}
        {item.litres != null ? <Copy>{item.litres} litres</Copy> : null}
        {item.text ? <Copy>{item.text}</Copy> : null}
        {item.resolution ? <Copy>{item.resolution}</Copy> : null}
        {item.photos.map((path, index) => <Button key={path} title={`View evidence photo ${index + 1}`} variant="secondary" onPress={() => action.run(async () => {
          const response = await workspaceStorage(grant).createSignedUrl(path, 30);
          if (response.error || !response.data) throw new Error("This photo is unavailable.");
          setPhoto(response.data.signedUrl);
        })} />)}
        {photo ? <Image accessibilityLabel="Record evidence" source={{ uri: photo }} style={{ width: "100%", height: 240 }} resizeMode="contain" /> : null}
        {item.kind === "expense" && item.recordId ? <ViewProof grant={grant} kind="request" record={item.recordId} /> : null}
        {item.kind === "fuel" && item.recordId ? <ViewProof grant={grant} kind="issue" record={item.recordId} /> : null}
        <Button title="Share link to this notification" variant="secondary" onPress={() => action.run(async () => {
          const url = applicationLink("activity", { grant, notice: selected });
          await Share.share({ message: url });
        })} />
      </> : null}
      </Panel>
    </Screen>;
  }
  return <Screen title="Notifications" eyebrow={company} onBack={onBack}>
    <Panel>
    {notices.isPending ? <Loading /> : null}
    {notices.error ? <Copy error>{notices.error.message}</Copy> : null}
    {notices.data?.length===0?<EmptyState category="sites" title="You’re up to date"/>:null}
    {notices.data?.map(item=><RecordRow key={item.id} title={item.message} status={item.read_at?undefined:"Unread"} category="sites" icon="bell"
      onPress={()=>setSelected(item.id)}/>)}
    <Button title="Refresh" variant="secondary" onPress={() => { void notices.refetch(); }} />
    </Panel>
  </Screen>;
}
