import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";
import { File } from "expo-file-system";

type LegacyDraft = { account: string; workspace: string; kind: string; data: string };
let connection: Promise<SQLite.SQLiteDatabase> | undefined;

async function openLegacyDatabase() {
  const database = await SQLite.openDatabaseAsync("drafts.db");
  try {
    if (!(await database.getFirstAsync("PRAGMA cipher_version"))) {
      throw new Error("The older encrypted draft database cannot be opened by this app build.");
    }
    let key = await SecureStore.getItemAsync("drafts.key");
    if (!key) {
      key = Array.from(await Crypto.getRandomBytesAsync(32), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      await SecureStore.setItemAsync("drafts.key", key);
    }
    if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("The older draft storage key is unavailable.");
    await database.execAsync(`PRAGMA key = "x'${key}'"`);
    const exists = await database.getFirstAsync<{ name: string }>(
      "select name from sqlite_master where type='table' and name='drafts'",
    );
    if (exists)
      await database.runAsync("delete from drafts where saved_at < ?", Date.now() - 7 * 86400000);
    return database;
  } catch (reason) {
    await database.closeAsync();
    throw reason;
  }
}

function legacyDatabase() {
  connection ??= openLegacyDatabase().catch((reason: unknown) => {
    connection = undefined;
    throw reason;
  });
  return connection;
}

export async function listLegacyDrafts(account: string): Promise<LegacyDraft[]> {
  const databaseDirectory = SQLite.defaultDatabaseDirectory;
  const directoryUri = databaseDirectory.startsWith("file://")
    ? databaseDirectory
    : `file://${databaseDirectory}`;
  const file = new File(directoryUri, "drafts.db");
  if (!file.exists) return [];
  const database = await legacyDatabase();
  const exists = await database.getFirstAsync<{ name: string }>(
    "select name from sqlite_master where type='table' and name='drafts'",
  );
  if (!exists) return [];
  return database.getAllAsync<LegacyDraft>(
    "select account,workspace,kind,data from drafts where account=? and saved_at >= ?",
    account,
    Date.now() - 7 * 86400000,
  );
}

export async function removeLegacyDraft(account: string, workspace: string, kind: string) {
  await (
    await legacyDatabase()
  ).runAsync(
    "delete from drafts where account=? and workspace=? and kind=?",
    account,
    workspace,
    kind,
  );
}

export async function removeLegacyDraftDatabase() {
  if (!connection) return;
  const database = await connection;
  const exists = await database.getFirstAsync<{ name: string }>(
    "select name from sqlite_master where type='table' and name='drafts'",
  );
  const count = exists
    ? await database.getFirstAsync<{ count: number }>("select count(*) as count from drafts")
    : { count: 0 };
  if ((count?.count ?? 0) > 0) return;
  await database.closeAsync();
  connection = undefined;
  await SQLite.deleteDatabaseAsync("drafts.db");
  await SecureStore.deleteItemAsync("drafts.key");
}
