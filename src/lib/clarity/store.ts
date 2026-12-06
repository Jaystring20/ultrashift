// Storage for Clarity Lab client entries.
//
// Due-process rules this module enforces:
// - Entries are append-only. Every save adds a version; nothing is overwritten.
// - Each version is timestamped.
// - A stage is marked complete only through markComplete().
//
// The current implementation keeps data on this device (localStorage).
// A Supabase implementation with the same interface will replace it once the
// project and login are in place (see supabase/migrations/0001_clarity_lab_core.sql).

export type FieldValue = string | boolean;

export interface EntryVersion {
  value: FieldValue;
  savedAt: string; // ISO timestamp
}

export interface ClarityState {
  // key: `${stageKey}.${fieldKey}` -> versions, oldest first
  entries: Record<string, EntryVersion[]>;
  // stageKey -> ISO timestamp when the stage was completed
  completed: Record<string, string>;
}

export interface ClarityStore {
  load(): ClarityState;
  saveFields(stageKey: string, values: Record<string, FieldValue>): ClarityState;
  markComplete(stageKey: string): ClarityState;
}

const STORAGE_KEY = "ultrashift.clarity-lab.v1";

const emptyState = (): ClarityState => ({ entries: {}, completed: {} });

function readRaw(): ClarityState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<ClarityState>;
    return {
      entries: parsed.entries ?? {},
      completed: parsed.completed ?? {},
    };
  } catch {
    // Corrupt data: start clean rather than crash. The old value stays in
    // localStorage under the same key until the next successful save.
    return emptyState();
  }
}

function writeRaw(state: ClarityState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export const localClarityStore: ClarityStore = {
  load: readRaw,

  saveFields(stageKey, values) {
    const state = readRaw();
    const now = new Date().toISOString();
    for (const [fieldKey, value] of Object.entries(values)) {
      const id = `${stageKey}.${fieldKey}`;
      const versions = state.entries[id] ?? [];
      const last = versions[versions.length - 1];
      // Only record a new version when the value actually changed.
      if (!last || last.value !== value) {
        state.entries[id] = [...versions, { value, savedAt: now }];
      }
    }
    writeRaw(state);
    return state;
  },

  markComplete(stageKey) {
    const state = readRaw();
    if (!state.completed[stageKey]) {
      state.completed[stageKey] = new Date().toISOString();
    }
    writeRaw(state);
    return state;
  },
};

// Latest value for a field, or undefined if never saved.
export function latestValue(
  state: ClarityState,
  stageKey: string,
  fieldKey: string,
): FieldValue | undefined {
  const versions = state.entries[`${stageKey}.${fieldKey}`];
  return versions?.[versions.length - 1]?.value;
}

// A stage is unlocked when it is the first stage, or the previous stage is complete.
export function isStageUnlocked(
  state: ClarityState,
  stageKeys: string[],
  stageKey: string,
): boolean {
  const i = stageKeys.indexOf(stageKey);
  if (i <= 0) return i === 0;
  return Boolean(state.completed[stageKeys[i - 1]]);
}
