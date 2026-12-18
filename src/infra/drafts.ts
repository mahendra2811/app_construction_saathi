import { File } from "expo-file-system";
import { db, queryRpc } from "@/src/infra/supabase";
import {
  listLegacyDrafts,
  removeLegacyDraft,
  removeLegacyDraftDatabase,
} from "@/src/infra/legacyDrafts";

type DraftKind = "progress" | "damage" | "complaint";
type Workspace = { grant_id: string };

let migration: { account: string; promise: Promise<void> } | undefined;

function withoutLocalAttachments(value: unknown): { data: Record<string, unknown>; files: File[] } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("A saved draft has an invalid format and could not be migrated.");
  }
  const data = { ...(value as Record<string, unknown>) };
  const files: File[] = [];
  const photos = data.photos;
  if (photos && typeof photos === "object" && !Array.isArray(photos)) {
    for (const uri of Object.values(photos as Record<string, unknown>)) {
      if (typeof uri === "string" && uri.startsWith("file://")) {
        try {
          const file = new File(uri);
          if (file.exists) files.push(file);
        } catch {
          // A missing cache file does not block draft migration.
        }
      }
    }
  }
  delete data.photos;
  return { data, files };
}

function removeLocalFiles(files: File[]) {
  for (const file of files) {
    try {
      if (file.exists) file.delete();
    } catch {
      // A missing cache file does not block cloud persistence.
    }
  }
}

async function migrateLegacyDrafts(account: string, workspaceIds?: string[]) {
  const { data: auth, error: authError } = await db().auth.getUser();
  if (authError || !auth.user || auth.user.id !== account) {
    throw new Error("Sign in again before migrating this device’s saved drafts.");
  }
  const drafts = await listLegacyDrafts(account);
  if (!drafts.length) {
    await removeLegacyDraftDatabase();
    return;
  }
  const grantIds =
    workspaceIds ??
    (await queryRpc<Workspace[]>("workspaces", {})).map((workspace) => workspace.grant_id);
  const grants = new Set(grantIds);
  for (const draft of drafts) {
    if (!grants.has(draft.workspace)) {
      throw new Error(
        "A saved draft belongs to a workspace that is not available to this account. It remains on this device until access is restored.",
      );
    }
    if (!("progress damage complaint" as string).split(" ").includes(draft.kind)) {
      throw new Error(
        "A saved draft has an unsupported type. It remains on this device until it can be migrated safely.",
      );
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(draft.data);
    } catch {
      throw new Error(
        "A saved draft could not be read, so it was kept on this device for recovery.",
      );
    }
    const prepared = withoutLocalAttachments(parsed);
    await queryRpc("workspace_draft_save", {
      p_grant: draft.workspace,
      p_kind: draft.kind,
      p_data: prepared.data,
    });
    removeLocalFiles(prepared.files);
    await removeLegacyDraft(account, draft.workspace, draft.kind);
  }
  await removeLegacyDraftDatabase();
}

async function ensureLegacyMigration(account: string, workspaceIds?: string[]) {
  if (migration?.account !== account) {
    const pending = migrateLegacyDrafts(account, workspaceIds).catch((reason: unknown) => {
      if (migration?.account === account) migration = undefined;
      throw reason;
    });
    migration = { account, promise: pending };
  }
  await migration.promise;
}

export async function migrateLegacyDraftsForAccount(account: string, workspaceIds: string[]) {
  await ensureLegacyMigration(account, workspaceIds);
}

export async function readDraft<T>(account: string, workspace: string, kind: DraftKind) {
  await ensureLegacyMigration(account);
  return queryRpc<T | null>("workspace_draft_get", { p_grant: workspace, p_kind: kind });
}

export async function saveDraft(
  account: string,
  workspace: string,
  kind: DraftKind,
  data: unknown,
) {
  const { data: auth, error } = await db().auth.getUser();
  if (error || !auth.user || auth.user.id !== account)
    throw new Error("Sign in again to save this draft.");
  const prepared = withoutLocalAttachments(data);
  await queryRpc("workspace_draft_save", {
    p_grant: workspace,
    p_kind: kind,
    p_data: prepared.data,
  });
  removeLocalFiles(prepared.files);
}

export async function clearDrafts(account: string, workspace: string, kind: DraftKind) {
  const { data: auth, error } = await db().auth.getUser();
  if (error || !auth.user || auth.user.id !== account)
    throw new Error("Sign in again to clear this draft.");
  await queryRpc("workspace_draft_delete", { p_grant: workspace, p_kind: kind });
}
