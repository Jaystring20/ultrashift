// Admin (lead facilitator) data access for Clarity Lab.
//
// Reads and inserts go straight to Supabase under RLS (see
// supabase/migrations/0002_admin_and_enrolments.sql and 20261222061647_pricing_promos_registrations.sql).
// Confirming payment goes through the confirm-enrolment Edge Function, because it needs
// the service role. Promo codes and cohort moves go through database functions that
// check admin status and apply their rules in one step.

import { supabase } from "@/lib/supabase";

export type PaymentStatus = "pending" | "confirmed";
export type PromoKind = "percent" | "fixed" | "both";

export interface CohortRow {
  id: string;
  name: string;
  price_ngn: number;
  list_fee_ngn: number | null;
  description: string | null;
  starts_on: string | null;
  published: boolean;
  image_path: string | null;
}

export interface EnrolmentRow {
  id: string;
  cohort_id: string;
  email: string;
  full_name: string;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  created_at: string;
  confirmed_at: string | null;
  base_price_ngn: number | null;
  discount_ngn: number;
  amount_due_ngn: number | null;
  promo_code_id: string | null;
  source: "admin" | "registration_form";
  registration_data: RegistrationData | null;
  receipt_token: string;
  receipt_filename: string | null;
  receipt_uploaded_at: string | null;
  user_id: string | null;
}

export interface RegistrationData {
  phone?: string;
  city?: string;
  occupation?: string;
  whyJoin?: string;
  focusAreas?: string[];
  otherFocus?: string;
  expectations?: string;
  receivedAt?: string;
}

export interface PromoRow {
  id: string;
  code: string;
  kind: PromoKind;
  percent_off: number | null;
  fixed_off_ngn: number | null;
  expires_at: string | null;
  max_uses: number | null;
  uses: number;
  cohort_id: string | null;
  active: boolean;
  show_on_listing: boolean;
  label: string | null;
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

export async function loadAdminData(): Promise<{
  cohorts: CohortRow[];
  enrolments: EnrolmentRow[];
  promos: PromoRow[];
}> {
  const [cohortsRes, enrolmentsRes, promosRes] = await Promise.all([
    supabase
      .from("cohorts")
      .select("id, name, price_ngn, list_fee_ngn, description, starts_on, published, image_path")
      .order("created_at", { ascending: true }),
    supabase
      .from("enrolments")
      .select("id, cohort_id, email, full_name, payment_status, payment_reference, created_at, confirmed_at, base_price_ngn, discount_ngn, amount_due_ngn, promo_code_id, source, registration_data, receipt_token, receipt_filename, receipt_uploaded_at, user_id")
      .order("created_at", { ascending: false }),
    supabase
      .from("promo_codes")
      .select("id, code, kind, percent_off, fixed_off_ngn, expires_at, max_uses, uses, cohort_id, active, show_on_listing, label")
      .order("created_at", { ascending: false }),
  ]);
  if (cohortsRes.error) throw cohortsRes.error;
  if (enrolmentsRes.error) throw enrolmentsRes.error;
  if (promosRes.error) throw promosRes.error;
  return {
    cohorts: (cohortsRes.data ?? []) as CohortRow[],
    enrolments: (enrolmentsRes.data ?? []) as EnrolmentRow[],
    promos: (promosRes.data ?? []) as PromoRow[],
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
    source: "admin",
  });
  if (error) throw error;
}

export async function applyPromo(enrolmentId: string, code: string): Promise<number> {
  const { data, error } = await supabase.rpc("apply_promo_code", {
    p_enrolment: enrolmentId,
    p_code: code.trim(),
  });
  if (error) throw error;
  return Number(data);
}

export async function removePromo(enrolmentId: string): Promise<void> {
  const { error } = await supabase.rpc("remove_promo_code", { p_enrolment: enrolmentId });
  if (error) throw error;
}

export async function moveEnrolment(enrolmentId: string, cohortId: string): Promise<void> {
  const { error } = await supabase.rpc("move_enrolment", {
    p_enrolment: enrolmentId,
    p_cohort: cohortId,
  });
  if (error) throw error;
}

export interface NewPromo {
  code: string;
  kind: PromoKind;
  percentOff?: number;
  fixedOff?: number;
  expiresAt?: string; // yyyy-mm-dd, end of that day in Lagos time. Optional: no end date if empty.
  maxUses?: number;
  cohortId?: string;
  showOnListing?: boolean;
  label?: string;
}

export async function createPromo(input: NewPromo): Promise<void> {
  const { error } = await supabase.from("promo_codes").insert({
    code: input.code.trim().toUpperCase(),
    kind: input.kind,
    percent_off: input.kind === "fixed" ? null : input.percentOff ?? null,
    fixed_off_ngn: input.kind === "percent" ? null : input.fixedOff ?? null,
    expires_at: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59+01:00`).toISOString() : null,
    max_uses: input.maxUses ?? null,
    cohort_id: input.cohortId || null,
    show_on_listing: input.showOnListing ?? false,
    label: input.label?.trim() || null,
  });
  if (error) throw error;
}

export async function setPromoActive(promoId: string, active: boolean): Promise<void> {
  const { error } = await supabase.from("promo_codes").update({ active }).eq("id", promoId);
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

// Plain-language message for a database error raised by the rules above.
export function friendlyError(e: unknown): string {
  if (e && typeof e === "object" && "message" in e) {
    return String((e as { message: unknown }).message);
  }
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

export interface NewProgramme {
  id?: string;
  name: string;
  description?: string;
  startsOn?: string; // yyyy-mm-dd
  listFee?: number;  // the original fee, shown at checkout
  price: number;     // what someone without a code pays
  published: boolean;
}

export async function saveProgramme(input: NewProgramme): Promise<string> {
  const { data, error } = await supabase.rpc("admin_save_programme", {
    p_id: input.id ?? null,
    p_name: input.name,
    p_description: input.description ?? null,
    p_starts_on: input.startsOn || null,
    p_list_fee: input.listFee ?? null,
    p_price: input.price,
    p_published: input.published,
  });
  if (error) throw error;
  return data as string;
}

// Participant checkout (receipt link). The token is the credential.
export interface CheckoutInfo {
  listingPrice: number | null; // the lowest advertised code price for this programme, if any
  programme: string;
  description: string | null;
  startsOn: string | null;
  listFee: number;
  basePrice: number;
  discount: number;
  amountDue: number;
  promoCode: string | null;
  paymentStatus: PaymentStatus;
  receiptUploaded: boolean;
  bank: { price_ngn: number; bank: string; account_name: string; account_number: string } | null;
}

export async function loadCheckout(token: string): Promise<CheckoutInfo | null> {
  const { data, error } = await supabase.rpc("checkout_for_token", { p_token: token });
  if (error) throw error;
  return (data as CheckoutInfo | null) ?? null;
}

export async function applyCheckoutCode(token: string, code: string): Promise<CheckoutInfo | null> {
  const { data, error } = await supabase.rpc("apply_checkout_code", { p_token: token, p_code: code });
  if (error) throw error;
  return data as CheckoutInfo | null;
}

// Programme image: uploaded to the public programme-images bucket by an admin, then the
// path is saved on the programme. Replacing it leaves the old file in place.
export async function uploadProgrammeImage(programmeId: string, file: File): Promise<void> {
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${programmeId}/${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("programme-images")
    .upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (uploadError) throw uploadError;
  const { error } = await supabase.rpc("admin_set_programme_image", { p_id: programmeId, p_path: path });
  if (error) throw error;
}

export function programmeImageUrl(path: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from("programme-images").getPublicUrl(path).data.publicUrl;
}

// Public listing. Codes are never returned; see public_programmes() in the migration.
export interface PublicProgramme {
  id: string;
  name: string;
  description: string | null;
  starts_on: string | null;
  full_fee: number;
  price: number;
  image_path: string | null;
  code_price: number | null;
  ends_on: string | null;
  places_left: number | null;
}

export async function loadPublicProgrammes(): Promise<PublicProgramme[]> {
  const { data, error } = await supabase.rpc("public_programmes");
  if (error) throw error;
  return (data as PublicProgramme[]) ?? [];
}

// Edit a code's end date, use limit and listing visibility. Earlier registrations keep the
// discount they already received.
export async function updatePromo(input: {
  id: string;
  expiresAt?: string; // yyyy-mm-dd, end of that day in Lagos time; empty for no end date
  maxUses?: number | null;
  showOnListing: boolean;
  label?: string;
}): Promise<void> {
  const { error } = await supabase.rpc("admin_update_promo", {
    p_id: input.id,
    p_expires_at: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59+01:00`).toISOString() : null,
    p_max_uses: input.maxUses ?? null,
    p_show_on_listing: input.showOnListing,
    p_label: input.label?.trim() || null,
  });
  if (error) throw error;
}

// ---- Admin management (super admin only for changes) ----

export interface AdminMember {
  user_id: string;
  email: string;
  role: "super_admin" | "admin";
  created_at: string;
}

export async function isSuperAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_super_admin");
  if (error) throw error;
  return Boolean(data);
}

export async function listAdmins(): Promise<AdminMember[]> {
  const { data, error } = await supabase.rpc("admin_list_admins");
  if (error) throw error;
  return (data ?? []) as AdminMember[];
}

export async function addAdminByEmail(email: string, role: "super_admin" | "admin"): Promise<void> {
  const { error } = await supabase.rpc("admin_add_admin", { p_email: email.trim(), p_role: role });
  if (error) throw error;
}

export async function setAdminRole(userId: string, role: "super_admin" | "admin" | "remove"): Promise<void> {
  const { error } = await supabase.rpc("admin_set_admin", { p_user: userId, p_role: role });
  if (error) throw error;
}
