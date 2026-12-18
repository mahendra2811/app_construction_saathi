import { useQuery } from "@tanstack/react-query";
import { requireOptionalNativeModule } from "expo";
import { Directory, File, FileMode, Paths } from "expo-file-system";
import { fetch } from "expo/fetch";
import * as Sharing from "expo-sharing";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { db, queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Icon, Loading, Screen } from "@/src/ui/primitives";
import { Panel } from "@/src/ui/techBuilderViews";
import { colors, font } from "@/src/ui/techBuilderTheme";
import { useAction } from "@/src/ui/useAction";
import { Choices, DatePeriod, dateError, dateToday, periodError } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";

const sectionLabels = {
  field: "Field work",
  materials: "Materials",
  fleet: "Fleet and diesel",
  money: "Money entries and totals",
};
type Section = keyof typeof sectionLabels;
type Site = { id: string; name: string };
const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const downloads = requireOptionalNativeModule<{
  saveWorkbook(uri: string, name: string): Promise<string>;
  openWorkbook?(uri: string): Promise<void>;
}>("ConstructionDownloads");
const sizeLimit = 20 * 1024 * 1024;
type Destination = "downloads" | "folder" | "share";
type ExportStatus = { destination: Destination; label: string; progress?: number };
type SavedCopy = { file: File; name: string; uri: string; location: string };

function removeTemporaryFile(file?: File) {
  try {
    if (file?.exists) file.delete();
  } catch {
    /* Android may already have evicted it. */
  }
}

async function writeResponse(
  response: Response,
  file: File,
  signal: AbortSignal,
  onProgress: (progress?: number) => void,
) {
  const length = Number(response.headers.get("Content-Length"));
  const encoded = response.headers.get("Content-Encoding");
  if (length > sizeLimit && (!encoded || encoded === "identity"))
    throw new Error("Choose a shorter date range. The workbook exceeds 20 MB.");
  if (!response.body) throw new Error("The workbook is unavailable. Try again.");
  file.create();
  const writer = file.open(FileMode.WriteOnly);
  const reader = response.body.getReader();
  let size = 0;
  let lastPercent = -1;
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > sizeLimit)
        throw new Error("Choose a shorter date range. The workbook exceeds 20 MB.");
      await writer.writeBytes(value);
      if (length > 0 && (!encoded || encoded === "identity")) {
        const percent = Math.min(Math.floor((size / length) * 100), 100);
        if (percent !== lastPercent) {
          lastPercent = percent;
          onProgress(percent / 100);
        }
      }
    }
    if (signal.aborted) throw new Error("Download interrupted.");
    if (size < 4) throw new Error("The workbook is unavailable. Try again.");
  } catch (reason) {
    await reader.cancel().catch(() => undefined);
    throw reason;
  } finally {
    reader.releaseLock();
    writer.close();
  }
}

export function Reports({ workspace, onBack }: { workspace: Workspace; onBack: () => void }) {
  const [from, setFrom] = useState(() => dateToday().slice(0, 7) + "-01");
  const [to, setTo] = useState(dateToday);
  const [site, setSite] = useState(workspace.site_id ?? "");
  const [sections, setSections] = useState<Section[]>(["money"]);
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState<ExportStatus>();
  const [canCancel, setCanCancel] = useState(false);
  const [saved, setSaved] = useState<SavedCopy>();
  const request = useRef<AbortController | null>(null);
  const recent = useRef<File | undefined>(undefined);
  useEffect(
    () => () => {
      request.current?.abort();
      removeTemporaryFile(recent.current);
    },
    [],
  );
  const action = useAction();
  const { grant_id: grant, company_name: company } = workspace;
  const choices = useQuery({
    queryKey: ["report-sites", grant],
    enabled: !workspace.site_id,
    queryFn: ({ signal }) =>
      queryRpc<{ sites: Site[] }>("field_bootstrap", { p_grant: grant }, signal),
  });
  const options =
    workspace.role === "accountant"
      ? (["money"] as Section[])
      : (Object.keys(sectionLabels) as Section[]);
  const goodDates = !dateError(from) && !dateError(to) && !periodError(from, to, 93);
  const canSaveDirectly =
    Platform.OS === "android" && Number(Platform.Version) >= 29 && Boolean(downloads);

  const siteAvailable = Boolean(workspace.site_id || choices.isSuccess);

  function exportFile(destination: Destination) {
    setChecked(true);
    if (!goodDates || !sections.length || !siteAvailable) return;
    action.run(async () => {
      if (destination === "share" && !(await Sharing.isAvailableAsync())) {
        throw new Error(
          "Sharing is unavailable on this device. Save the workbook to a file instead.",
        );
      }
      const controller = new AbortController();
      request.current = controller;
      setCanCancel(true);
      let timedOut = false;
      let file: File | undefined;
      let keep = false;
      const timeout = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 90_000);
      setStatus({ destination, label: "Preparing workbook…" });
      try {
        const endpoint = process.env.EXPO_PUBLIC_SUPABASE_URL;
        const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
        const { data, error } = await db().auth.getSession();
        if (error || !data.session || !endpoint || !publishableKey)
          throw new Error("Sign in again to export reports.");
        const response = await fetch(new URL("/functions/v1/export-workbook", endpoint), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            apikey: publishableKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ grant, site: site || null, from, to, sections }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(body?.message ?? "Could not generate the workbook.");
        }
        if (!response.headers.get("Content-Type")?.startsWith(mime))
          throw new Error("The server did not return an Excel workbook.");
        const folder = new Directory(Paths.cache, "construction-exports");
        folder.create({ idempotent: true, intermediates: true });
        for (const item of folder.list()) {
          if (
            item instanceof File &&
            item.modificationTime != null &&
            Date.now() - item.modificationTime > 60 * 60 * 1000
          )
            removeTemporaryFile(item);
        }
        const filename = `Construction-Saathi_${from}_${to}_${Date.now()}.xlsx`;
        file = new File(folder, filename);
        setStatus({ destination, label: "Downloading workbook…" });
        await writeResponse(response, file, controller.signal, (progress) => {
          setStatus({ destination, label: "Downloading workbook…", progress });
        });
        if (controller.signal.aborted) throw new Error("Download interrupted.");
        clearTimeout(timeout);
        request.current = null;
        setCanCancel(false);

        if (destination === "share") {
          setStatus({ destination, label: "Opening share sheet…" });
          await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: "Share workbook" });
          keep = true; // The receiving Android app may open the cache file after the share sheet returns.
          return "Share sheet opened.";
        }

        let uri: string;
        let location: string;
        if (destination === "downloads" && downloads) {
          setStatus({ destination, label: "Saving workbook…" });
          uri = await downloads.saveWorkbook(file.uri, filename);
          location = "Downloads → Construction Saathi";
        } else {
          setStatus({ destination, label: "Choose a folder…" });
          const chosen = await Directory.pickDirectoryAsync().catch((reason: unknown) => {
            if (reason instanceof Error && /picker was cancelled by the user/i.test(reason.message))
              return undefined;
            throw reason;
          });
          if (!chosen) return "Folder selection cancelled.";
          setStatus({ destination, label: "Saving workbook…" });
          const output = chosen.createFile(filename, mime);
          try {
            await file.copy(output, { overwrite: true });
          } catch (reason) {
            removeTemporaryFile(output);
            throw reason;
          }
          uri = output.uri;
          location = chosen.name || "Selected folder";
        }
        removeTemporaryFile(recent.current);
        recent.current = file;
        keep = true;
        setSaved({ file, name: filename, uri, location });
      } catch (reason) {
        if (!controller.signal.aborted) {
          if (reason instanceof Error && /ENOSPC|no space|disk full/i.test(reason.message)) {
            throw new Error("Free up device storage, then try exporting again.");
          }
          throw reason;
        }
        if (timedOut)
          throw new Error(
            "The export timed out. Check your connection or choose a shorter date range.",
          );
        return "Download cancelled.";
      } finally {
        clearTimeout(timeout);
        request.current = null;
        setCanCancel(false);
        if (!keep) removeTemporaryFile(file);
        setStatus(undefined);
      }
    });
  }

  return (
    <Screen
      title="Excel reports"
      eyebrow={company}
      onBack={onBack}
      navigationDisabled={action.busy}
      pending={status?.label ?? (choices.isFetching ? "Loading report sites" : undefined)}
      progress={status?.progress}
    >
      <View
        pointerEvents={action.busy ? "none" : "auto"}
        importantForAccessibility={action.busy ? "no-hide-descendants" : "auto"}
        style={styles.settings}
      >
        <Panel title="Report period" category="reports">
          {!workspace.site_id ? (
            <Choices
              title="Site"
              items={[{ id: "", name: "All permitted sites" }, ...(choices.data?.sites ?? [])]}
              value={site}
              onChange={(value) => {
                action.resetFeedback();
                setSite(value);
              }}
            />
          ) : null}
          {!workspace.site_id && choices.isPaused && !choices.data ? (
            <Copy>Reconnect to load report sites.</Copy>
          ) : null}
          {!workspace.site_id && choices.isLoading ? (
            <Loading label="Loading report sites" />
          ) : null}
          {choices.error ? (
            <>
              <Copy error>{choices.error.message}</Copy>
              <Button
                title="Retry report sites"
                variant="secondary"
                busy={choices.isFetching}
                onPress={() => {
                  void choices.refetch();
                }}
              />
            </>
          ) : null}
          <DatePeriod
            from={from}
            to={to}
            showErrors={checked}
            limit={93}
            onChange={(nextFrom, nextTo) => {
              action.resetFeedback();
              setFrom(nextFrom);
              setTo(nextTo);
            }}
          />
        </Panel>
        <Panel title="Sections">
          {options.map((section) => {
            const selected = sections.includes(section);
            return (
              <Pressable
                key={section}
                accessibilityRole="checkbox"
                accessibilityLabel={sectionLabels[section]}
                accessibilityState={{ checked: selected }}
                disabled={action.busy}
                style={[styles.option, selected && styles.selected]}
                onPress={() => {
                  action.resetFeedback();
                  setSections((current) =>
                    current.includes(section)
                      ? current.filter((item) => item !== section)
                      : [...current, section],
                  );
                }}
              >
                <View style={styles.check}>
                  {selected ? <Icon name="check-circle" color={colors.primary} /> : null}
                </View>
                <Text style={styles.label}>{sectionLabels[section]}</Text>
              </Pressable>
            );
          })}
          {checked && !sections.length ? <Copy error>Choose one or more sections.</Copy> : null}
        </Panel>
      </View>
      <Panel title="Export workbook">
        <Copy>Excel (.xlsx). Saving or sharing creates a separate copy of the report.</Copy>
        {action.error ? <Copy error>{action.error}</Copy> : null}
        {action.message ? <Copy announce>{action.message}</Copy> : null}
        {status ? <Copy announce>{status.label}</Copy> : null}
        {status?.progress !== undefined ? <Copy>{Math.floor(status.progress * 100)}%</Copy> : null}
        {status && canCancel ? (
          <Button
            title="Cancel download"
            variant="secondary"
            onPress={() => request.current?.abort()}
          />
        ) : null}
        {canSaveDirectly ? (
          <Button
            title="Save to Downloads"
            icon="download"
            busy={status?.destination === "downloads"}
            disabled={action.busy || !siteAvailable}
            onPress={() => exportFile("downloads")}
          />
        ) : null}
        <Button
          title="Choose a save folder"
          icon="folder"
          variant="secondary"
          busy={status?.destination === "folder"}
          disabled={action.busy || !siteAvailable}
          onPress={() => exportFile("folder")}
        />
        <Button
          title="Share workbook"
          variant="secondary"
          busy={status?.destination === "share"}
          disabled={action.busy || !siteAvailable}
          onPress={() => exportFile("share")}
        />
      </Panel>
      {saved ? (
        <Panel title="Saved workbook" category="reports">
          <Copy announce>
            {saved.name} · {saved.location}
          </Copy>
          {downloads?.openWorkbook && saved.uri.startsWith("content://") ? (
            <Button
              title="Open workbook"
              variant="secondary"
              disabled={action.busy}
              onPress={() => action.run(async () => downloads.openWorkbook?.(saved.uri))}
            />
          ) : null}
          <Button
            title="Share saved workbook"
            variant="secondary"
            disabled={action.busy}
            onPress={() =>
              action.run(async () => {
                if (!(await Sharing.isAvailableAsync()))
                  throw new Error("Sharing is unavailable on this device.");
                if (!saved.file.exists)
                  throw new Error(
                    "The temporary copy expired. Open the saved workbook from your files.",
                  );
                await Sharing.shareAsync(saved.file.uri, {
                  mimeType: mime,
                  dialogTitle: "Share workbook",
                });
              })
            }
          />
        </Panel>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  settings: { gap: 12 },
  option: {
    minHeight: 56,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    paddingHorizontal: 12,
  },
  selected: { backgroundColor: colors.primaryTint, borderColor: colors.primaryBorder },
  check: {
    borderRadius: 5,
    width: 26,
    height: 26,
    borderWidth: 1,
    borderColor: colors.strongBorder,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  label: { fontFamily: font.medium, color: colors.ink, fontSize: 15, flex: 1 },
});
