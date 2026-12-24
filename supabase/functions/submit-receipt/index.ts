// Accepts a bank-transfer receipt from a participant, using their private receipt link.
//
// The link carries the enrolment's receipt_token (a random UUID). Possession of
// that token is the only credential: it is sent to the participant once, by the
// admin, and never shown in any list a participant can read. Uploads go to the
// private payment-receipts bucket with the service role. Clients get no storage access.
//
// Environment:
//   CLARITY_ALLOWED_ORIGINS  comma-separated site origins (same as confirm-enrolment).

import { createClient } from "npm:@supabase/supabase-js@2";
import { escapeHtml, sendEmail } from "../_shared/email.ts";

const SITE_ORIGINS = (
  Deno.env.get("CLARITY_ALLOWED_ORIGINS") ??
  "https://ultrashift.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BUCKET = "payment-receipts";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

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

// Keep only safe characters so the stored name cannot escape its folder.
function safeName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "receipt";
  return base.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80) || "receipt";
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

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: "Send the receipt as a form upload" }, 400, cors);
  }

  const token = form.get("token");
  const file = form.get("file");
  if (typeof token !== "string" || !UUID.test(token)) {
    return json({ error: "This upload link is not valid" }, 404, cors);
  }
  if (!(file instanceof File) || file.size === 0) {
    return json({ error: "Choose a receipt file" }, 400, cors);
  }
  if (file.size > MAX_BYTES) {
    return json({ error: "The receipt must be 5 MB or smaller" }, 413, cors);
  }
  const ext = TYPES[file.type];
  if (!ext) {
    return json({ error: "Upload a JPG, PNG, WebP or PDF file" }, 415, cors);
  }

  const { data: enrolment, error: loadError } = await admin
    .from("enrolments")
    .select("id, payment_status, email, cohort_id, receipt_uploaded_at")
    .eq("receipt_token", token)
    .maybeSingle();
  if (loadError) {
    console.error("receipt lookup failed", loadError.message);
    return json({ error: "Could not save the receipt. Try again." }, 500, cors);
  }
  if (!enrolment) return json({ error: "This upload link is not valid" }, 404, cors);
  if (enrolment.payment_status === "confirmed") {
    return json({ error: "This payment is already confirmed. No new receipt is needed." }, 409, cors);
  }

  // Each upload gets its own path, so an earlier receipt is kept, not overwritten.
  const filename = safeName(file.name || `receipt.${ext}`);
  const path = `${enrolment.id}/${crypto.randomUUID()}-${filename.replace(/\.[^.]+$/, "")}.${ext}`;

  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    console.error("receipt upload failed", uploadError.message);
    return json({ error: "Could not save the receipt. Try again." }, 500, cors);
  }

  const { error: updateError } = await admin
    .from("enrolments")
    .update({
      receipt_path: path,
      receipt_filename: filename,
      receipt_uploaded_at: new Date().toISOString(),
    })
    .eq("id", enrolment.id)
    .eq("payment_status", "pending");
  if (updateError) {
    console.error("receipt record failed", updateError.message);
    return json({ error: "Could not save the receipt. Try again." }, 500, cors);
  }

  // Tell the participant the receipt arrived. Sent once, on the first upload.
  // A failure here does not undo the upload.
  if (!enrolment.receipt_uploaded_at) {
    const { data: cohort } = await admin
      .from("cohorts")
      .select("name")
      .eq("id", enrolment.cohort_id)
      .maybeSingle();
    const programme = escapeHtml(cohort?.name ?? "Clarity Lab");
    const html = `<p>Thank you. We have received your transfer receipt for <strong>${programme}</strong>.</p>
<p>We are checking it now. Once your payment is confirmed you will get a separate email with the link to sign in.</p>
<p>Clarity Lab, Ultrashift Limited</p>`;
    const sent = await sendEmail(enrolment.email, "We have received your Clarity Lab receipt", html);
    return json({ ok: true, emailSent: sent }, 200, cors);
  }

  return json({ ok: true, emailSent: false }, 200, cors);
});
