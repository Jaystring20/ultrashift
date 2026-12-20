// Admin (lead facilitator) data access for Clarity Lab.
//
// Reads and inserts go straight to Supabase under RLS (see
// supabase/migrations/0002_admin_and_enrolments.sql). Confirming payment goes
// through the confirm-enrolment Edge Function, because it needs the service role.

import { supabase } from "@/lib/supabase";

export type PaymentStatus = "pending" | "confirmed";

export interface CohortRow {
  id: string;
  name: string;
}

export interface EnrolmentRow {
  id: string;
  cohort_id: string;
  email: string;
  full_name: string;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  receipt_token: string;
  receipt_filename: string | null;
  receipt_uploaded_at: string | null;
  created_at: string;
  confirmed_at: string | null;
}

// null when nobody is signed in; otherwise whether the signed-in user is an admin.
export async function checkAdmin(): Promise<boolean | null> {
  // getSession does not throw when nobody is signed in, unlike getUser.
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const user = sessionData.session?.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function loadAdminData(): Promise<{ cohorts: CohortRow[]; enrolments: EnrolmentRow[] }> {
  const [cohortsRes, enrolmentsRes] = await Promise.all([
    supabase.from("cohorts").select("id, name").order("created_at", { ascending: true }),
    supabase
      .from("enrolments")
      .select(
        "id, cohort_id, email, full_name, payment_status, payment_reference, receipt_token, receipt_filename, receipt_uploaded_at, created_at, confirmed_at",
      )
      .order("created_at", { ascending: false }),
  ]);
  if (cohortsRes.error) throw cohortsRes.error;
  if (enrolmentsRes.error) throw enrolmentsRes.error;
  return {
    cohorts: cohortsRes.data ?? [],
    enrolments: (enrolmentsRes.data ?? []) as EnrolmentRow[],
  };
}

export async function addEnrolment(input: {
  cohortId: string;
  email: string;
  fullName: string;
  paymentReference: string;
}): Promise<void> {
  const { error } = await supabase.from("enrolments").insert({
    cohort_id: input.cohortId,
    email: input.email.trim().toLowerCase(),
    full_name: input.fullName.trim(),
    payment_reference: input.paymentReference.trim() || null,
  });
  if (error) throw error;
}

export interface ConfirmResult {
  emailSent: boolean;
}

// Confirms payment and creates the account. Safe to call again: it resends the sign-in email.
export async function confirmPayment(enrolmentId: string): Promise<ConfirmResult> {
  const { data, error } = await supabase.functions.invoke<{ ok: boolean; emailSent: boolean }>(
    "confirm-enrolment",
    { body: { enrolmentId } },
  );
  if (error) {
    let message = "Could not confirm payment. Try again.";
    const response = (error as { context?: Response }).context;
    if (response) {
      try {
        const body = (await response.json()) as { error?: string };
        if (body.error) message = body.error;
      } catch {
        // Keep the generic message when the body is not JSON.
      }
    }
    throw new Error(message);
  }
  return { emailSent: data?.emailSent ?? false };
}
