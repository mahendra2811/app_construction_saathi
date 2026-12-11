import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";

let connection: Promise<SQLite.SQLiteDatabase> | undefined;

async function open() {
  const database = await SQLite.openDatabaseAsync("drafts.db");
  try {
    if (!await database.getFirstAsync("PRAGMA cipher_version")) {
      throw new Error("Encrypted draft storage is not available in this build.");
    }
    let key = await SecureStore.getItemAsync("drafts.key");
    if (!key) {
      key = Array.from(await Crypto.getRandomBytesAsync(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
      await SecureStore.setItemAsync("drafts.key", key);
    }
    if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("The draft storage key is unavailable.");
    await database.execAsync(`PRAGMA key = "x'${key}'"`);
    await database.execAsync("create table if not exists drafts (account text not null, workspace text not null, kind text not null, data text not null, saved_at integer not null, primary key(account,workspace,kind))");
    await database.runAsync("delete from drafts where saved_at < ?", Date.now() - 7 * 86400000);
    return database;
  } catch (reason) {
    await database.closeAsync();
    throw reason;
  }
}

function database() {
  connection ??= open().catch((reason: unknown) => {
    connection = undefined;
    throw reason;
  });
  return connection;
}

export async function readDraft<T>(account: string, workspace: string, kind: string) {
  const result = await (await database()).getFirstAsync<{ data: string }>(
    "select data from drafts where account=? and workspace=? and kind=?",
    account, workspace, kind,
  );
  return result ? JSON.parse(result.data) as T : null;
}

export async function saveDraft(account: string, workspace: string, kind: string, data: unknown) {
  await (await database()).runAsync(
    "insert or replace into drafts(account,workspace,kind,data,saved_at) values (?,?,?,?,?)",
    account, workspace, kind, JSON.stringify(data), Date.now(),
  );
}

export async function clearDrafts(account: string, workspace?: string, kind?: string) {
  await (await database()).runAsync(
    "delete from drafts where account=? and (? is null or workspace=?) and (? is null or kind=?)",
    account, workspace ?? null, workspace ?? null, kind ?? null, kind ?? null,
  );
}
