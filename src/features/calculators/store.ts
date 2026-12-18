import * as SQLite from "expo-sqlite";
import { DEFAULT_SETTINGS, type CalcSettings } from "./types";
import type { FormState } from "./lib/compute";

export type SavedCalculation = {
  id: string;
  calcId: string;
  label: string;
  state: FormState;
  result: string;
};
export type CalculatorStore = {
  settings: CalcSettings;
  favourites: string[];
  recent: string[];
  unitPrefs: Record<string, string>;
  history: SavedCalculation[];
};
export const emptyCalculatorStore: CalculatorStore = {
  settings: DEFAULT_SETTINGS,
  favourites: [],
  recent: [],
  unitPrefs: {},
  history: [],
};
function validSettings(value: unknown): CalcSettings {
  const settings = { ...DEFAULT_SETTINGS };
  if (!value || typeof value !== "object") return settings;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof CalcSettings)[]) {
    const candidate = (value as Record<string, unknown>)[key];
    if (typeof candidate === "number" && Number.isFinite(candidate) && candidate > 0)
      settings[key] = candidate;
  }
  return settings;
}
let database: Promise<SQLite.SQLiteDatabase> | undefined;
async function storeDb() {
  database ??= (async () => {
    const db = await SQLite.openDatabaseAsync("calculator-preferences.db");
    await db.execAsync(
      "PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS calculator_state (user_id TEXT PRIMARY KEY NOT NULL, state_json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);",
    );
    return db;
  })();
  return database;
}
export async function readCalculatorStore(userId: string): Promise<CalculatorStore> {
  const db = await storeDb();
  const row = await db.getFirstAsync<{ state_json: string }>(
    "SELECT state_json FROM calculator_state WHERE user_id=?",
    userId,
  );
  if (!row) return emptyCalculatorStore;
  try {
    const parsed = JSON.parse(row.state_json) as Partial<CalculatorStore>;
    return {
      settings: validSettings(parsed.settings),
      favourites: Array.isArray(parsed.favourites)
        ? parsed.favourites.filter((x): x is string => typeof x === "string")
        : [],
      recent: Array.isArray(parsed.recent)
        ? parsed.recent.filter((x): x is string => typeof x === "string").slice(0, 20)
        : [],
      unitPrefs:
        parsed.unitPrefs && typeof parsed.unitPrefs === "object"
          ? Object.fromEntries(
              Object.entries(parsed.unitPrefs).filter(
                (entry): entry is [string, string] => typeof entry[1] === "string",
              ),
            )
          : {},
      history: Array.isArray(parsed.history)
        ? parsed.history
            .filter((x): x is SavedCalculation =>
              Boolean(x && typeof x.id === "string" && typeof x.calcId === "string" && x.state),
            )
            .slice(0, 50)
        : [],
    };
  } catch {
    return emptyCalculatorStore;
  }
}
export async function writeCalculatorStore(userId: string, state: CalculatorStore) {
  const db = await storeDb();
  await db.runAsync(
    "INSERT INTO calculator_state(user_id,state_json,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO UPDATE SET state_json=excluded.state_json,updated_at=CURRENT_TIMESTAMP",
    userId,
    JSON.stringify(state),
  );
}
