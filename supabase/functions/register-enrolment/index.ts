// Receives a registration from the Google Sheet (Apps Script) and records it as a
// pending enrolment in the "Registrations" holding cohort. Admins move it to a
// cohort and apply any promo code from the admin dashboard.
//
// Called server-to-server by the Apps Script, with the shared secret in the
// x-sheet-secret header. Not callable from the browser without the secret.
//
// Environment:
//   SHEET_SHARED_SECRET  long random string, also set in the Apps Script project properties.

import { createClient } from "npm:@supabase/supabase-js@2";

const SECRET = Deno.env.get("SHEET_SHARED_SECRET") ?? "";
const HOLDING_COHORT = "Registrations";

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!SECRET || req.headers.get("x-sheet-secret") !== SECRET) {
    return json({ error: "Not allowed" }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const email = text(body.email, 255).toLowerCase();
  const fullName = text(body.fullName, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Valid email required" }, 400);
  if (fullName.length < 2) return json({ error: "Full name required" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: cohort, error: cohortError } = await admin
    .from("cohorts")
    .select("id")
    .eq("name", HOLDING_COHORT)
    .maybeSingle();
  if (cohortError || !cohort) {
    console.error("holding cohort missing", cohortError?.message);
    return json({ error: "Registrations cohort is missing" }, 500);
  }

  // Keep the whole form answer so the admin can read it on the dashboard.
  const registrationData = {
    phone: text(body.phone, 30),
    city: text(body.city, 120),
    occupation: text(body.occupation, 160),
    whyJoin: text(body.whyJoin, 1000),
    focusAreas: Array.isArray(body.focusAreas) ? body.focusAreas.slice(0, 20) : [],
    otherFocus: text(body.otherFocus, 160),
    expectations: text(body.expectations, 1000),
    program: text(body.program, 80),
    receivedAt: new Date().toISOString(),
  };

  const { data: row, error: insertError } = await admin
    .from("enrolments")
    .insert({
      cohort_id: cohort.id,
      email,
      full_name: fullName,
      source: "registration_form",
      registration_data: registrationData,
    })
    .select("id")
    .single();

  if (insertError) {
    // Same email registered again: keep the first record and report it as a duplicate.
    if (insertError.code === "23505") return json({ ok: true, duplicate: true }, 200);
    console.error("registration insert failed", insertError.message);
    return json({ error: "Could not record the registration" }, 500);
  }

  return json({ ok: true, id: row.id }, 200);
});
