import { useQuery } from "@tanstack/react-query";
import { requireOptionalNativeModule } from "expo";
import { Directory, File, Paths } from "expo-file-system";
import { fetch } from "expo/fetch";
import * as Sharing from "expo-sharing";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { db, queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Icon, Screen } from "@/src/ui/primitives";
import { Panel } from "@/src/ui/techBuilderViews";
import { colors, font } from "@/src/ui/techBuilderTheme";
import { useAction } from "@/src/ui/useAction";
import { Choices, DatePeriod, dateError, dateToday, periodError } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";

const sectionLabels = { field: "Field work", materials: "Materials", fleet: "Fleet and diesel", money: "Money entries and totals" };
type Section = keyof typeof sectionLabels;
type Site = { id: string; name: string };
const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const downloads = requireOptionalNativeModule<{ saveWorkbook(uri: string, name: string): Promise<string> }>("ConstructionDownloads");

export function Reports({ workspace, onBack }: { workspace: Workspace; onBack: () => void }) {
  const [from, setFrom] = useState(() => dateToday().slice(0, 7) + "-01");
  const [to, setTo] = useState(dateToday);
  const [site, setSite] = useState(workspace.site_id ?? "");
  const [sections, setSections] = useState<Section[]>(["money"]);
  const [checked, setChecked] = useState(false);
  const [recent, setRecent] = useState<File>();
  const action = useAction();
  const { grant_id: grant, company_name: company } = workspace;
  const choices = useQuery({
    queryKey: ["report-sites", grant],
    enabled: !workspace.site_id,
    queryFn: ({ signal }) => queryRpc<{ sites: Site[] }>("field_bootstrap", { p_grant: grant }, signal),
  });
  const options = workspace.role === "accountant" ? ["money"] as Section[] : Object.keys(sectionLabels) as Section[];
  const goodDates = !dateError(from) && !dateError(to) && !periodError(from,to,93);
  const canSaveDirectly = Platform.OS === "android" && Number(Platform.Version) >= 29 && Boolean(downloads);

  function exportFile(destination: "downloads" | "folder" | "share") {
    setChecked(true);
    if (!goodDates || !sections.length) return;
    action.run(async () => {
      const endpoint = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      const { data, error } = await db().auth.getSession();
      if (error || !data.session || !endpoint || !publishableKey) throw new Error("Sign in again to export reports.");
      const response = await fetch(new URL("/functions/v1/export-workbook", endpoint), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
          apikey: publishableKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ grant, site: site || null, from, to, sections }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { message?: string } | null;
        throw new Error(body?.message ?? "Could not generate the workbook.");
      }
      if (!response.headers.get("Content-Type")?.startsWith(mime)) throw new Error("The server did not return an Excel workbook.");
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength < 4 || bytes.byteLength > 20 * 1024 * 1024) throw new Error("The workbook is unavailable or too large.");
      if (recent?.exists) recent.delete();
      const folder = new Directory(Paths.cache, "construction-exports");
      folder.create({ idempotent: true, intermediates: true });
      for (const item of folder.list()) {
        if (item instanceof File && item.modificationTime != null && Date.now() - item.modificationTime > 60 * 60 * 1000) item.delete();
      }
      const filename = `Construction-Saathi_${from}_${to}_${Date.now()}.xlsx`;
      const file = new File(folder, filename);
      await file.write(bytes);
      setRecent(file);
      if (destination === "downloads" && downloads) {
        await downloads.saveWorkbook(file.uri, filename);
        file.delete();
        setRecent(undefined);
        return "Saved in Downloads → Construction Saathi.";
      }
      if (destination === "folder") {
        const chosen = await Directory.pickDirectoryAsync();
        if (chosen == null) return;
        const output = chosen.createFile(filename, mime);
        try {
          await file.copy(output, { overwrite: true });
        } catch (reason) {
          output.delete();
          throw reason;
        }
        file.delete();
        setRecent(undefined);
        return "Workbook saved to the selected folder.";
      }
      if (!await Sharing.isAvailableAsync()) throw new Error("Sharing is unavailable on this device.");
      await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: "Share workbook" });
      return "Share sheet opened.";
    });
  }

  return <Screen title="Excel reports" eyebrow={company} onBack={()=>{if(!action.busy){if(recent?.exists)recent.delete();onBack();}}}>
    <Panel title="Report period" category="reports">
      {!workspace.site_id?<Choices title="Site" items={[{id:"",name:"All permitted sites"},...(choices.data?.sites??[])]}
        value={site} onChange={value=>{action.resetFeedback();setSite(value);}}/>:null}
      {choices.error?<Copy error>{choices.error.message}</Copy>:null}
      <DatePeriod from={from} to={to} showErrors={checked} limit={93} onChange={(nextFrom,nextTo)=>{action.resetFeedback();setFrom(nextFrom);setTo(nextTo);}}/>
    </Panel>
    <Panel title="Sections">
      {options.map(section=>{
        const selected=sections.includes(section);
        return <Pressable key={section} accessibilityRole="checkbox" accessibilityLabel={sectionLabels[section]} accessibilityState={{checked:selected}}
          style={[styles.option,selected&&styles.selected]} onPress={()=>{
            action.resetFeedback();
            setSections(current=>current.includes(section)?current.filter(item=>item!==section):[...current,section]);
          }}>
          <View style={styles.check}>{selected?<Icon name="check-circle" color={colors.primary}/>:null}</View>
          <Text style={styles.label}>{sectionLabels[section]}</Text>
        </Pressable>;
      })}
      {checked&&!sections.length?<Copy error>Choose one or more sections.</Copy>:null}
    </Panel>
    <Panel title="Export workbook">
      {action.error?<Copy error>{action.error}</Copy>:null}
      {action.message?<Copy>{action.message}</Copy>:null}
      {canSaveDirectly?<Button title={action.busy?"Preparing workbook…":"Save to Downloads"} icon="download" disabled={action.busy} onPress={()=>exportFile("downloads")}/>:null}
      <Button title="Choose a save folder" icon="folder" variant="secondary" disabled={action.busy} onPress={()=>exportFile("folder")}/>
      <Button title="Share workbook" variant="secondary" disabled={action.busy} onPress={()=>exportFile("share")}/>
    </Panel>
  </Screen>;
}

const styles=StyleSheet.create({
  option:{minHeight:56,borderRadius:8,borderWidth:1,borderColor:colors.border,flexDirection:"row",gap:10,alignItems:"center",paddingHorizontal:12},
  selected:{backgroundColor:colors.primaryTint,borderColor:colors.primaryBorder},
  check:{borderRadius:5,width:26,height:26,borderWidth:1,borderColor:colors.strongBorder,alignItems:"center",justifyContent:"center",backgroundColor:colors.surface},
  label:{fontFamily:font.medium,color:colors.ink,fontSize:15,flex:1},
});
