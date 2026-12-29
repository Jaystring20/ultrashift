// Saves a website enquiry (the Contact page form) and emails an alert to the team.
//
// Public endpoint, so it checks and limits what it accepts. The row is written with the
// service role, and alerts go to the footer address and the admin inbox.
//
// Environment:
//   CLARITY_ALLOWED_ORIGINS  comma-separated site origins.
//   RECEIPT_FROM_EMAIL       verified sender, e.g. "Ultrashift <noreply@ultrashiftltd.com>".
//   RESEND_API_KEY           from Resend.

import { createClient } from "npm:@supabase/supabase-js@2";
import { escapeHtml, sendEmail } from "../_shared/email.ts";

const SITE_ORIGINS = (
  Deno.env.get("CLARITY_ALLOWED_ORIGINS") ??
  "https://www.ultrashiftltd.com,https://ultrashiftltd.com,https://ultrashift.vercel.app,http://localhost:8080"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const ALERT_RECIPIENTS = ["Folucounsellor@gmail.com", "admin@ultrashiftltd.com"];

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "content-type, x-client-info, apikey",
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
    return json({ error: "Origin not allowed" }, 403, cors);
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request" }, 400, cors);
  }

  // Honeypot: real visitors leave this empty. Pretend success so bots learn nothing.
  if (text(body.website, 200)) return json({ ok: true }, 200, cors);

  const name = text(body.name, 120);
  const email = text(body.email, 255).toLowerCase();
  const phone = text(body.phone, 40);
  const company = text(body.company, 160);
  const service = text(body.service, 160);
  const message = text(body.message, 4000);

  if (name.length < 2) return json({ error: "Please share your name" }, 400, cors);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Enter a valid email" }, 400, cors);
  if (message.length < 5) return json({ error: "Tell us a little about what you need" }, 400, cors);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: row, error } = await admin
    .from("contact_enquiries")
    .insert({
      name,
      email,
      phone: phone || null,
      company: company || null,
      service: service || null,
      message,
    })
    .select("id")
    .single();
  if (error) {
    console.error("enquiry insert failed", error.message);
    return json({ error: "Could not send your message. Please try again." }, 500, cors);
  }

  // Alerts are sent after the save, so a mail failure never loses the enquiry.
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "—"],
    ["Company", company || "—"],
    ["Interested in", service || "—"],
  ];
  const html = `
    <h2>New enquiry from the website</h2>
    <table cellpadding="6">
      ${rows.map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`).join("")}
    </table>
    <p><strong>Message</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
    <p>Reply in the admin dashboard, under Enquiries.</p>
  `;
  await Promise.all(
    ALERT_RECIPIENTS.map((to) => sendEmail(to, `New enquiry: ${name}`, html)),
  );

  return json({ ok: true, id: row.id }, 200, cors);
});
