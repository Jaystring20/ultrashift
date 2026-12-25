// Registration from the Clarity Lab page form (no programme chosen yet).
//
// Saves the registration in Supabase first, in the holding "Registrations" cohort, the same
// place register-enrolment uses. Then copies it once to the Google Sheet (see _shared/sheet.ts).
// A Sheet failure does not lose the registration: sheet_synced_at stays empty and a later
// attempt with the same email sends the copy again.
//
// No secret: the browser calls this directly. A hidden "website" field catches bots.

import { createClient } from "npm:@supabase/supabase-js@2";
import { sendToSheet } from "../_shared/sheet.ts";

const SITE_ORIGINS = (
  Deno.env.get("CLARITY_ALLOWED_ORIGINS") ??
  "https://ultrashift.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const HOLDING_COHORT = "Registrations";

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "x-client-info, apikey, content-type",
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

// Same limit as public-register: 10 attempts per hashed IP in an hour, kept in registration_attempts.
async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("IP_HASH_SALT") ?? "";
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get("origin");
  const siteOrigin =
    requestOrigin && SITE_ORIGINS.includes(requestOrigin) ? requestOrigin : SITE_ORIGINS[0];
  const cors = corsHeaders(siteOrigin);

  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (requestOrigin && !SITE_ORIGINS.includes(requestOrigin)) {
    return json({ ok: false, error: "Origin not allowed" }, 403, cors);
  }
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405, cors);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "Invalid JSON" }, 400, cors);
  }

  // Honeypot: real people leave this empty. Answer as if saved, store nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json({ ok: true, sheet: "pending" }, 200, cors);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);
  const { count: recent, error: limitError } = await admin
    .from("registration_attempts")
    .select("ip_hash", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gt("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if (limitError) {
    console.error("rate limit check failed", JSON.stringify(limitError));
    return json({ ok: false, error: "Could not save the registration. Try again." }, 500, cors);
  }
  if ((recent ?? 0) >= 10) {
    return json({ ok: false, error: "Too many attempts. Try again in an hour." }, 429, cors);
  }
  await admin.from("registration_attempts").insert({ ip_hash: ipHash });

  const email = text(body.email, 255).toLowerCase();
  const fullName = text(body.fullName, 200);
  const phone = text(body.phone, 30);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ ok: false, error: "Enter a valid email address" }, 400, cors);
  }
  if (fullName.length < 2) return json({ ok: false, error: "Enter your full name" }, 400, cors);

  const { data: cohort, error: cohortError } = await admin
    .from("cohorts")
    .select("id, name")
    .eq("name", HOLDING_COHORT)
    .maybeSingle();
  if (cohortError || !cohort) {
    console.error("holding cohort missing", cohortError?.message);
    return json({ ok: false, error: "Could not save the registration. Try again." }, 500, cors);
  }

  const focusAreas = Array.isArray(body.focusAreas)
    ? body.focusAreas.filter((x) => typeof x === "string").slice(0, 20)
    : [];
  const registrationData = {
    phone,
    city: text(body.city, 120),
    occupation: text(body.occupation, 160),
    whyJoin: text(body.whyJoin, 1000),
    focusAreas,
    otherFocus: text(body.otherFocus, 160),
    expectations: text(body.expectations, 1000),
    program: text(body.program, 80) || "Clarity Lab",
    receivedAt: new Date().toISOString(),
  };

  let enrolmentId: string;
  let duplicate = false;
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
    if (insertError.code !== "23505") {
      console.error("registration insert failed", insertError.message);
      return json({ ok: false, error: "Could not save the registration. Try again." }, 500, cors);
    }
    // Same email already registered: keep the first record, but still copy it to the Sheet if that never happened.
    const { data: existing } = await admin
      .from("enrolments")
      .select("id")
      .eq("cohort_id", cohort.id)
      .eq("email", email)
      .maybeSingle();
    if (!existing) return json({ ok: false, error: "Could not save the registration. Try again." }, 500, cors);
    enrolmentId = existing.id;
    duplicate = true;
  } else {
    enrolmentId = row.id;
  }

  const { data: synced } = await admin
    .from("enrolments")
    .select("sheet_synced_at")
    .eq("id", enrolmentId)
    .single();

  let sheet: "synced" | "pending" = synced?.sheet_synced_at ? "synced" : "pending";
  if (sheet === "pending") {
    const ok = await sendToSheet({
      enrolmentId,
      program: cohort.name,
      fullName,
      email,
      phone,
      city: registrationData.city,
      occupation: registrationData.occupation,
      whyJoin: registrationData.whyJoin,
      focusAreas,
      otherFocus: registrationData.otherFocus,
      expectations: registrationData.expectations,
      source: "registration_form",
    });
    if (ok) {
      await admin
        .from("enrolments")
        .update({ sheet_synced_at: new Date().toISOString() })
        .eq("id", enrolmentId)
        .is("sheet_synced_at", null);
      sheet = "synced";
    }
  }

  return json({ ok: true, duplicate, sheet }, 200, cors);
});
