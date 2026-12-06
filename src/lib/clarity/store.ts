// Storage for Clarity Lab client entries, backed by Supabase.
//
// Due-process rules this module relies on (enforced in the database, see
// supabase/migrations/0001_clarity_lab_core.sql):
// - Entries are append-only. Every save inserts a new version; nothing is updated.
// - Each version is timestamped by the database.
// - Participants can only read and write their own rows, and only inside a cohort
//   they belong to as a participant.

import { supabase } from "@/lib/supabase";

export type FieldValue = string | boolean;

export interface EntryVersion {
  value: FieldValue;
  savedAt: string; // ISO timestamp from the database
}

export interface ClarityState {
  cohortId: string | null; // null means the account is not enrolled in a cohort
  // key: `${stageKey}.${fieldKey}` -> versions, oldest first
  entries: Record<string, EntryVersion[]>;
  // stageKey -> ISO timestamp when the stage was completed
  completed: Record<string, string>;
}

// Returns null when nobody is signed in.
export async function loadClarityState(): Promise<ClarityState | null> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const { data: membership, error: memberError } = await supabase
    .from("cohort_members")
    .select("cohort_id")
    .eq("user_id", user.id)
    .eq("role", "participant")
    .limit(1)
    .maybeSingle();
  if (memberError) throw memberError;

  const empty: ClarityState = {
    cohortId: membership?.cohort_id ?? null,
    entries: {},
    completed: {},
  };
  if (!membership) return empty;

  const [entriesRes, completionsRes] = await Promise.all([
    supabase
      .from("stage_entries")
      .select("stage_key, field_key, value, version, created_at")
      .eq("user_id", user.id)
      .order("version", { ascending: true }),
    supabase
      .from("stage_completions")
      .select("stage_key, completed_at")
      .eq("user_id", user.id),
  ]);
  if (entriesRes.error) throw entriesRes.error;
  if (completionsRes.error) throw completionsRes.error;

  const entries: Record<string, EntryVersion[]> = {};
  for (const row of entriesRes.data ?? []) {
    const id = `${row.stage_key}.${row.field_key}`;
    (entries[id] ??= []).push({
      value: row.value as FieldValue,
      savedAt: row.created_at,
    });
  }

  const completed: Record<string, string> = {};
  for (const row of completionsRes.data ?? []) {
    completed[row.stage_key] = row.completed_at;
  }

  return { ...empty, entries, completed };
}

// Appends a new version for each field whose value changed. Unchanged fields are skipped.
export async function saveFields(
  state: ClarityState,
  stageKey: string,
  values: Record<string, FieldValue>,
): Promise<void> {
  if (!state.cohortId) throw new Error("Not enrolled in a cohort");
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) throw new Error("Not signed in");

  const rows = [];
  for (const [fieldKey, value] of Object.entries(values)) {
    const versions = state.entries[`${stageKey}.${fieldKey}`] ?? [];
    const last = versions[versions.length - 1];
    if (last && last.value === value) continue;
    rows.push({
      cohort_id: state.cohortId,
      user_id: user.id,
      stage_key: stageKey,
      field_key: fieldKey,
      value,
      version: versions.length + 1,
    });
  }
  if (rows.length === 0) return;

  const { error } = await supabase.from("stage_entries").insert(rows);
  if (error) throw error;
}

export async function markStageComplete(
  state: ClarityState,
  stageKey: string,
): Promise<void> {
  if (!state.cohortId) throw new Error("Not enrolled in a cohort");
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) throw new Error("Not signed in");

  // Only the first completion timestamp is meaningful for the unlock order,
  // so keep the existing one if the stage was already completed.
  if (state.completed[stageKey]) return;

  const { error } = await supabase.from("stage_completions").upsert(
    {
      cohort_id: state.cohortId,
      user_id: user.id,
      stage_key: stageKey,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,stage_key" },
  );
  if (error) throw error;
}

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
  if (i < 0) return false;
  if (i === 0) return true;
  return Boolean(state.completed[stageKeys[i - 1]]);
}
