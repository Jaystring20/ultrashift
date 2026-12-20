// Confirms a bank-transfer payment for an enrolment, creates the participant's
// account and cohort membership, then sends the sign-in (magic-link) email.
// Refuses to confirm until the participant has uploaded a payment receipt.
//
// Called by the admin dashboard with the admin's session token. Only rows in
// the `admins` table may call it. Uses the service role key, which Supabase
// provides to Edge Functions as SUPABASE_SERVICE_ROLE_KEY. Never put that key
// in the browser.
//
// Environment:
//   CLARITY_ALLOWED_ORIGINS  comma-separated site origins (default: the production
//                            site and the local dev server). The first entry is
//                            used for the email redirect when the caller sends no origin.

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

const SITE_ORIGINS = (
  Deno.env.get("CLARITY_ALLOWED_ORIGINS") ??
  "https://ultrashift.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

// Finds the auth user for an email, creating one if none exists.
async function findOrCreateUser(admin: SupabaseClient, email: string): Promise<string> {
  const created = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (created.data.user) return created.data.user.id;

  // Most likely the account already exists. Look it up by email.
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (hit) return hit.id;
    if (data.users.length < 1000) break;
  }
  throw new Error("Could not find or create the participant account");
}

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get("origin");
  const siteOrigin =
    requestOrigin && SITE_ORIGINS.includes(requestOrigin) ? requestOrigin : SITE_ORIGINS[0];
  const cors = corsHeaders(siteOrigin);

  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (requestOrigin && !SITE_ORIGINS.includes(requestOrigin)) {
    return json({ error: "Origin not allowed" }, 403, cors);
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Who is calling, and are they an admin?
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return json({ error: "Sign in required" }, 401, cors);

  const { data: caller, error: callerError } = await admin.auth.getUser(jwt);
  if (callerError || !caller.user) return json({ error: "Sign in required" }, 401, cors);

  const { data: adminRow, error: adminError } = await admin
    .from("admins")
    .select("user_id")
    .eq("user_id", caller.user.id)
    .maybeSingle();
  if (adminError) {
    console.error("admin check failed", adminError.message);
    return json({ error: "Could not check admin status" }, 500, cors);
  }
  if (!adminRow) return json({ error: "Admins only" }, 403, cors);

  // 2. Which enrolment?
  let enrolmentId: unknown;
  try {
    ({ enrolmentId } = (await req.json()) as { enrolmentId?: unknown });
  } catch {
    return json({ error: "Invalid JSON" }, 400, cors);
  }
  if (typeof enrolmentId !== "string" || !UUID.test(enrolmentId)) {
    return json({ error: "enrolmentId is required" }, 400, cors);
  }

  const { data: enrolment, error: loadError } = await admin
    .from("enrolments")
    .select("id, cohort_id, email, payment_status, user_id, receipt_uploaded_at")
    .eq("id", enrolmentId)
    .maybeSingle();
  if (loadError) {
    console.error("enrolment load failed", loadError.message);
    return json({ error: "Could not load the enrolment" }, 500, cors);
  }
  if (!enrolment) return json({ error: "Enrolment not found" }, 404, cors);

  // 2b. Receipt gate: no account and no access until the participant has sent a receipt.
  // Skipped for rows already confirmed, so a resend of the sign-in email still works.
  if (enrolment.payment_status !== "confirmed" && !enrolment.receipt_uploaded_at) {
    return json({ error: "The participant has not uploaded a payment receipt yet" }, 409, cors);
  }

  try {
    // 3. Confirm payment (skipped if already confirmed, so this is safe to repeat).
    if (enrolment.payment_status !== "confirmed") {
      const userId = enrolment.user_id ?? (await findOrCreateUser(admin, enrolment.email));

      const { error: memberError } = await admin.from("cohort_members").upsert(
        { cohort_id: enrolment.cohort_id, user_id: userId, role: "participant" },
        { onConflict: "cohort_id,user_id", ignoreDuplicates: true },
      );
      if (memberError) throw memberError;

      // Only move a row that is still pending, so two confirmations cannot race.
      const { error: updateError } = await admin
        .from("enrolments")
        .update({
          payment_status: "confirmed",
          confirmed_at: new Date().toISOString(),
          confirmed_by: caller.user.id,
          user_id: userId,
        })
        .eq("id", enrolment.id)
        .eq("payment_status", "pending");
      if (updateError) throw updateError;
    }

    // 4. Send the sign-in email. Uses the anon key, like the sign-in page does.
    const anon = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error: otpError } = await anon.auth.signInWithOtp({
      email: enrolment.email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${siteOrigin}/clarity-lab/dashboard`,
      },
    });
    if (otpError) console.error("sign-in email failed", otpError.message);

    return json({ ok: true, status: "confirmed", emailSent: !otpError }, 200, cors);
  } catch (err) {
    console.error("confirm-enrolment failed", err instanceof Error ? err.message : err);
    return json({ error: "Could not confirm payment. Try again." }, 500, cors);
  }
});
