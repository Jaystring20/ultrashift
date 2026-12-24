// Public registration for a published Clarity Lab programme, from the programme page.
//
// Browser -> this function -> public_register() in the database. Keeps the Google Sheet
// path (register-enrolment) unchanged.
//
// Protections:
//   - A hidden "website" field. Bots that fill it get a fake success and nothing is stored.
//   - Rate limit per hashed IP address, enforced in the database (10 an hour).
//   - Until email is configured (RESEND_API_KEY and RECEIPT_FROM_EMAIL), no checkout link is
//     shown on screen, because anyone could then take another person's link by typing their
//     email. The response is 'contact' and the team sends the link by hand from admin.
//   - Once email is configured: a new registration gets its link on screen and by email; an
//     email that is already registered is sent the link by email only, nothing is shown.
//
// Environment:
//   CLARITY_ALLOWED_ORIGINS  comma-separated site origins. The first entry is the default.
//   IP_HASH_SALT             random string, so stored IP hashes can't be reversed easily.
//   RESEND_API_KEY, RECEIPT_FROM_EMAIL  see _shared/email.ts.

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

async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("IP_HASH_SALT") ?? "";
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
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

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON" }, 400, cors);
  }

  // Honeypot: real people leave this empty.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return json({ ok: true, status: "check_email" }, 200, cors);
  }

  const programmeId = typeof body.programmeId === "string" ? body.programmeId : "";
  if (!UUID.test(programmeId)) return json({ error: "Choose a programme" }, 400, cors);

  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const email = text(body.email, 255);
  const fullName = text(body.fullName, 200);
  const phone = text(body.phone, 30);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = await hashIp(ip);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await admin.rpc("public_register", {
    p_programme: programmeId,
    p_email: email,
    p_full_name: fullName,
    p_phone: phone,
    p_ip_hash: ipHash,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("Too many attempts")) return json({ error: message }, 429, cors);
    if (message.includes("valid email") || message.includes("full name") || message.includes("shorter phone")) {
      return json({ error: message }, 400, cors);
    }
    if (message.includes("not open for registration")) return json({ error: message }, 404, cors);
    console.error("public_register failed", message);
    return json({ error: "Could not register. Try again." }, 500, cors);
  }

  const result = data as { status: "created" | "existing"; token: string };
  const checkoutUrl = `${siteOrigin}/clarity-lab/receipt?token=${encodeURIComponent(result.token)}`;
  const emailReady = Boolean(Deno.env.get("RESEND_API_KEY") && Deno.env.get("RECEIPT_FROM_EMAIL"));

  if (!emailReady) {
    // No way to deliver a link safely yet. The place is saved; the team sends the link.
    return json({ ok: true, status: "contact" }, 200, cors);
  }

  if (result.status === "existing") {
    // Email the link to the address already registered. Reveal nothing on screen.
    const html = `<p>You already have a place in this programme. Here is your checkout link:</p>
<p><a href="${escapeHtml(checkoutUrl)}">${escapeHtml(checkoutUrl)}</a></p>
<p>Clarity Lab, Ultrashift Limited</p>`;
    const sent = await sendEmail(email.toLowerCase(), "Your Clarity Lab checkout link", html);
    return json({ ok: true, status: sent ? "check_email" : "contact" }, 200, cors);
  }

  // New registration: the link is shown on screen, and also emailed (best effort).
  const html = `<p>Thank you for registering for Clarity Lab. Your checkout link is below. It shows your price and where to pay.</p>
<p><a href="${escapeHtml(checkoutUrl)}">${escapeHtml(checkoutUrl)}</a></p>
<p>Clarity Lab, Ultrashift Limited</p>`;
  await sendEmail(email.toLowerCase(), "Your Clarity Lab checkout link", html);
  return json({ ok: true, status: "created", checkoutUrl }, 200, cors);
});
