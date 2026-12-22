// Returns a short-lived link to view a participant's uploaded receipt.
// Admins only. Called from the admin dashboard with the admin's session token.
// Uses the service role key, which must never reach the browser.

import { createClient } from "npm:@supabase/supabase-js@2";

const SITE_ORIGINS = (
  Deno.env.get("CLARITY_ALLOWED_ORIGINS") ??
  "https://ultrashift.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LINK_SECONDS = 300;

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

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return json({ error: "Sign in required" }, 401, cors);

  const { data: caller, error: callerError } = await admin.auth.getUser(jwt);
  if (callerError || !caller.user) return json({ error: "Sign in required" }, 401, cors);

  const { data: adminRow, error: adminError } = await admin
    .from("admins")
    .select("user_id")
    .eq("user_id", caller.user.id)
    .maybeSingle();
  if (adminError) return json({ error: "Could not check admin status" }, 500, cors);
  if (!adminRow) return json({ error: "Admins only" }, 403, cors);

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
    .select("receipt_path")
    .eq("id", enrolmentId)
    .maybeSingle();
  if (loadError) return json({ error: "Could not load the enrolment" }, 500, cors);
  if (!enrolment) return json({ error: "Enrolment not found" }, 404, cors);
  if (!enrolment.receipt_path) return json({ error: "No receipt uploaded yet" }, 404, cors);

  const { data: signed, error: signError } = await admin.storage
    .from("payment-receipts")
    .createSignedUrl(enrolment.receipt_path, LINK_SECONDS);
  if (signError || !signed) {
    console.error("signed url failed", signError?.message);
    return json({ error: "Could not open the receipt. Try again." }, 500, cors);
  }

  return json({ url: signed.signedUrl, expiresIn: LINK_SECONDS }, 200, cors);
});
