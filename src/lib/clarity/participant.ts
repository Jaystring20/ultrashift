// Read-only access for facilitators to one participant's saved answers.
// Uses the admin read policies on enrolments, stage_entries and stage_completions
// (migration 0002), so no database change is needed.

import { supabase } from "@/lib/supabase";
import type { ClarityState, EntryVersion, FieldValue } from "@/lib/clarity/store";
import type { PaymentStatus } from "@/lib/clarity/admin";

export interface ParticipantRecord {
  id: string;
  cohort_id: string;
  full_name: string;
  email: string;
  payment_status: PaymentStatus;
  user_id: string | null;
}

export async function loadParticipant(enrolmentId: string): Promise<ParticipantRecord | null> {
  const { data, error } = await supabase
    .from("enrolments")
    .select("id, cohort_id, full_name, email, payment_status, user_id")
    .eq("id", enrolmentId)
    .maybeSingle();
  if (error) throw error;
  return (data as ParticipantRecord | null) ?? null;
}

// Builds the same shape as a participant's own state, so the same helpers can read it.
export async function loadParticipantState(row: ParticipantRecord): Promise<ClarityState> {
  const empty: ClarityState = { cohortId: row.cohort_id, entries: {}, completed: {} };
  if (!row.user_id) return empty;

  const [entriesRes, completionsRes] = await Promise.all([
    supabase
      .from("stage_entries")
      .select("stage_key, field_key, value, version, created_at")
      .eq("user_id", row.user_id)
      .order("version", { ascending: true }),
    supabase.from("stage_completions").select("stage_key, completed_at").eq("user_id", row.user_id),
  ]);
  if (entriesRes.error) throw entriesRes.error;
  if (completionsRes.error) throw completionsRes.error;

  const entries: Record<string, EntryVersion[]> = {};
  for (const r of entriesRes.data ?? []) {
    const key = `${r.stage_key}.${r.field_key}`;
    (entries[key] ??= []).push({ value: r.value as FieldValue, savedAt: r.created_at });
  }
  const completed: Record<string, string> = {};
  for (const c of completionsRes.data ?? []) completed[c.stage_key] = c.completed_at;
  return { cohortId: row.cohort_id, entries, completed };
}
