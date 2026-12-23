// Private facilitator notes for one participant. Admin-only in the database (migration 0010).
// If that migration has not been applied yet, every call reports `available: false` and the
// admin page explains it, rather than failing.

import { supabase } from "@/lib/supabase";

export interface FacilitatorNote {
  agreed: string;
  nextStep: string;
  reviewDate: string; // yyyy-mm-dd, or "" when not set
  updatedAt: string | null;
}

export type NoteLoad = { available: true; note: FacilitatorNote | null } | { available: false; reason: string };

export async function loadFacilitatorNote(enrolmentId: string): Promise<NoteLoad> {
  const { data, error } = await supabase
    .from("facilitator_notes")
    .select("agreed, next_step, review_date, updated_at")
    .eq("enrolment_id", enrolmentId)
    .maybeSingle();
  if (error) return { available: false, reason: error.message };
  if (!data) return { available: true, note: null };
  return {
    available: true,
    note: {
      agreed: data.agreed ?? "",
      nextStep: data.next_step ?? "",
      reviewDate: data.review_date ?? "",
      updatedAt: data.updated_at ?? null,
    },
  };
}

export async function saveFacilitatorNote(enrolmentId: string, note: Omit<FacilitatorNote, "updatedAt">): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  const { error } = await supabase.from("facilitator_notes").upsert(
    {
      enrolment_id: enrolmentId,
      agreed: note.agreed.trim() || null,
      next_step: note.nextStep.trim() || null,
      review_date: note.reviewDate || null,
      updated_by: userData.user?.id ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "enrolment_id" },
  );
  if (error) throw error;
}
