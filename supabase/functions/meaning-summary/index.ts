// AI meaning summary (DRAFT, not deployed). Generates one summary per scope for a
// participant and stores it as a draft. Admins approve, edit or reject drafts.
//
// Actions (POST JSON):
//   { action: "consent", consentText }                participant records consent
//   { action: "withdraw" }                             participant withdraws consent and hides approved text
//   { action: "generate", scope, input }              participant, after consent
//   { action: "review", id, decision, body? }         admin: approve | edit | reject
//
// Privacy: `input` is built on the client from the answer labels and the participant's
// own notes only. Emails, phone numbers and web links are masked here before anything
// leaves the server. Names written in free-text notes are NOT detected automatically.
//
// Environment (set as Edge Function secrets, never in the browser):
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY  (provided by Supabase)
//   ASSEMBLYAI_API_KEY  the AssemblyAI API key, used for the LLM Gateway (add it in
//                       Supabase only, never in chat or in the repository)
//   MEANING_MODEL       optional, default claude-haiku-5-5 (Haiku 5.5 on the gateway)
//   MEANING_GATEWAY_URL optional, default the US gateway. Use https://llmgw.eu.assemblyai.com/v1/chat/completions
//                       to keep processing in the EU. EU routing can add a 10% surcharge.
//   CLARITY_ALLOWED_ORIGINS  as for confirm-enrolment

import { createClient } from "npm:@supabase/supabase-js@2";

// Short scope summaries use Haiku. The combined profile uses a stronger model (see the PR for cost).
const MODEL = Deno.env.get("MEANING_MODEL") ?? "claude-haiku-5-5";
const MODEL_COMBINED = Deno.env.get("MEANING_MODEL_COMBINED") ?? "claude-sonnet-5-5";
const MAX_BODY = 6000;
// The consent text the person agrees to. It must match CONSENT_TEXT in the client. A row with any other
// text (for example, consent given to an earlier wording) does not count, so people agree again.
const CONSENT_TEXT = "Everything you answered in Self, Situation and Strategy, with the notes you wrote, will be sent to AssemblyAI, which passes them to the Claude model (by Anthropic) to write a short summary. AssemblyAI says it keeps no copy of the text of these requests or replies, only usage records, and does not use them for training. A copy of the summary is kept in Ultrashift's database until it is withdrawn or deleted. Your name, account details and contact details are not sent, and email addresses, phone numbers and links are removed from notes. Please do not write names in your notes, because names are not removed automatically. Your facilitator reviews each summary before you see it, and the full profile is kept with your summary. You can always use the template reading instead.";
const SCOPES = ["self", "situation", "strategy", "combined"] as const;
type Scope = (typeof SCOPES)[number];

const SYSTEM = [
  "You write a short meaning reading for a person doing a self-discovery exercise.",
  "Use only the answers provided. Quote the person's own words exactly as written, in quotation marks.",
  "Do not diagnose, score, rank or label the person with a type they did not choose.",
  "Mark gaps: if an answer is missing, say so plainly and do not guess it.",
  "Write at most 80 words, in plain English, in the second person.",
  "Finish with one question the person could bring to a one-to-one session.",
].join(" ");

const SYSTEM_PROFILE = [
  "You write a personal profile for a person doing a self-discovery programme, from their own answers only.",
  "Use only the answers provided. Quote the person's own words exactly as written, in quotation marks, where they support a point.",
  "Never invent facts, history, feelings or traits that are not in the answers.",
  "Do not diagnose, make clinical or psychological claims, or label the person with a type they did not choose.",
  "Explain how the temperament, Clarity Style and Clarity Pattern fit together, but say they reflect the answers, not scores.",
  "If an area has no answers, say so plainly and do not guess. If there are too few answers overall for a reliable profile, say that first and keep the profile short.",
  "Format exactly: a heading 'At a glance' with three short lines; then these headings in this order:",
  "'How your parts fit together', 'Strengths', 'Patterns to watch', 'What drives you', 'Where Situation and Strategy agree with you', 'Where they pull against you', 'Questions for your one-to-one'.",
  "Under each heading write two to four plain sentences or short bullet points. Write in the second person. No more than 700 words.",
].join(" ");

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const PHONE = /\+?\d[\d\s().-]{7,}\d/g;
const LINK = /https?:\/\/\S+/g;

export function redact(text: string, limit = 500): string {
  return text
    .replace(EMAIL, "[email removed]")
    .replace(LINK, "[link removed]")
    .replace(PHONE, "[number removed]")
    .slice(0, limit);
}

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

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// AssemblyAI LLM Gateway: OpenAI-style chat completions. The key goes in the
// `authorization` header with no "Bearer" prefix, as in AssemblyAI's examples.
async function callModel(userText: string, model: string, system: string, maxTokens: number): Promise<string> {
  const key = Deno.env.get("ASSEMBLYAI_API_KEY");
  if (!key) throw new Error("ASSEMBLYAI_API_KEY is not set");
  const url =
    Deno.env.get("MEANING_GATEWAY_URL") ?? "https://llmgw.us.assemblyai.com/v1/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      authorization: key,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: userText },
      ],
    }),
  });
  if (!res.ok) {
    // Logs the gateway's error message only (never the request or the reply), so a failure can be diagnosed.
    const detail = await res.text().then((t) => {
      try {
        const j = JSON.parse(t);
        const m = j?.error?.message ?? j?.message ?? j?.error ?? "";
        return String(m).slice(0, 160);
      } catch {
        return "";
      }
    });
    throw new Error(`model request failed: ${res.status} ${detail}`.trim());
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || text.trim() === "") throw new Error("empty model reply");
  return text.trim().slice(0, MAX_BODY);
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const allowed = (Deno.env.get("CLARITY_ALLOWED_ORIGINS") ?? "https://ultrashift.vercel.app,http://localhost:8080")
    .split(",").map((s) => s.trim()).filter(Boolean);
  const cors = corsHeaders(allowed.includes(origin) ? origin : allowed[0]);
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405, cors);

  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "sign in first" }, 401, cors);

  const url = Deno.env.get("SUPABASE_URL")!;
  const service = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { data: userData, error: userErr } = await service.auth.getUser(token);
  if (userErr || !userData.user) return json({ error: "sign in first" }, 401, cors);
  const userId = userData.user.id;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400, cors);
  }

  if (body.action === "consent") {
    if (String(body.consentText ?? "").length < 20) return json({ error: "consent text missing" }, 400, cors);
    // Stores the current wording from this server, not whatever the browser sends.
    const { error } = await service
      .from("meaning_summary_consent")
      .upsert({ participant_id: userId, consent_text: CONSENT_TEXT, consented_at: new Date().toISOString() });
    if (error) {
      console.error("consent save failed:", error.message);
      return json({ error: "could not record consent" }, 500, cors);
    }
    return json({ ok: true }, 200, cors);
  }

  if (body.action === "withdraw") {
    // Removes consent and hides any approved summaries from the participant. Nothing
    // is sent to the model after this, and the template reading stays.
    const { error: delErr } = await service.from("meaning_summary_consent").delete().eq("participant_id", userId);
    if (delErr) return json({ error: "could not withdraw consent" }, 500, cors);
    const { error: hideErr } = await service
      .from("meaning_summaries")
      .update({ status: "rejected", reviewed_at: new Date().toISOString() })
      .eq("participant_id", userId)
      .eq("status", "approved");
    if (hideErr) return json({ error: "could not hide summaries" }, 500, cors);
    return json({ ok: true }, 200, cors);
  }

  if (body.action === "generate") {
    const scope = body.scope as Scope;
    if (!SCOPES.includes(scope)) return json({ error: "unknown scope" }, 400, cors);

    // Consent first. Nothing is sent to the model without it.
    const { data: consent, error: consentErr } = await service
      .from("meaning_summary_consent")
      .select("participant_id, consent_text")
      .eq("participant_id", userId)
      .maybeSingle();
    if (consentErr) {
      console.error("consent lookup failed:", consentErr.message);
      return json({ error: "could not check consent" }, 500, cors);
    }
    if (!consent || consent.consent_text !== CONSENT_TEXT) return json({ error: "consent needed" }, 403, cors);

    // Stable: if an approved summary exists, return it instead of making a new one.
    const { data: approved } = await service
      .from("meaning_summaries")
      .select("body, version")
      .eq("participant_id", userId)
      .eq("scope", scope)
      .eq("status", "approved")
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (approved) return json({ status: "approved", body: approved.body }, 200, cors);

    const input = String(body.input ?? "").trim();
    if (input === "") return json({ error: "no answers to summarise" }, 400, cors);
    const cleaned = redact(input, scope === "combined" ? 8000 : 500);
    const inputHash = await sha256(`${scope}|${cleaned}`);

    // Reuse an existing draft for the same input rather than paying for another call.
    const { data: same } = await service
      .from("meaning_summaries")
      .select("id, body, status")
      .eq("participant_id", userId)
      .eq("scope", scope)
      .eq("input_hash", inputHash)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    // Only approved text is ever returned to the participant. A draft or rejected body stays on the server.
    if (same) return json({ status: same.status, body: same.status === "approved" ? same.body : null }, 200, cors);

    let text: string;
    try {
      text = scope === "combined"
        ? await callModel(cleaned, MODEL_COMBINED, SYSTEM_PROFILE, 1800)
        : await callModel(cleaned, MODEL, SYSTEM, 300);
    } catch (e) {
      // Logs the reason only (never the answers or the reply). The participant sees the template reading.
      console.error("model unavailable:", e instanceof Error ? e.message : "unknown error");
      return json({ status: "unavailable" }, 200, cors);
    }

    const { data: last } = await service
      .from("meaning_summaries")
      .select("version")
      .eq("participant_id", userId)
      .eq("scope", scope)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    const version = (last?.version ?? 0) + 1;

    const { error } = await service.from("meaning_summaries").insert({
      participant_id: userId,
      scope,
      version,
      body: text,
      status: "draft",
      model: scope === "combined" ? MODEL_COMBINED : MODEL,
      input_hash: inputHash,
    });
    if (error) {
      console.error("draft save failed:", error.message);
      return json({ error: "could not save the draft" }, 500, cors);
    }
    return json({ status: "draft", body: null }, 200, cors);
  }

  // Admin only. Sends one short fixed prompt in several body shapes and returns the gateway's answer
  // for each, so the field the gateway rejects can be found. No participant data is sent.
  if (body.action === "diagnose") {
    const { data: admin } = await service.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
    if (!admin) return json({ error: "admins only" }, 403, cors);
    const key = Deno.env.get("ASSEMBLYAI_API_KEY") ?? "";
    const url = Deno.env.get("MEANING_GATEWAY_URL") ?? "https://llmgw.us.assemblyai.com/v1/chat/completions";
    const user = { role: "user", content: "Reply with OK." };
    const system = { role: "system", content: "You are a test. Reply with OK." };
    const variants: { name: string; body: Record<string, unknown> }[] = [
      { name: "Short summaries, as the app sends it", body: { model: MODEL, max_tokens: 300, messages: [system, user] } },
      { name: "Short summaries, no output limit", body: { model: MODEL, messages: [system, user] } },
      { name: "Short summaries, minimal (one message)", body: { model: MODEL, messages: [user] } },
      { name: "Combined profile, as the app sends it", body: { model: MODEL_COMBINED, max_tokens: 1800, messages: [system, user] } },
      { name: "Fixed test model, minimal (one message)", body: { model: "gpt-5-nano", messages: [user] } },
      { name: "Fixed test model, as the app sends it", body: { model: "gpt-5-nano", max_tokens: 300, messages: [system, user] } },
    ];
    const results = [];
    for (const v of variants) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { authorization: key, "content-type": "application/json" },
          body: JSON.stringify(v.body),
        });
        const t = await res.text();
        results.push({ name: v.name, model: String(v.body.model), status: res.status, message: t.slice(0, 160) });
      } catch (e) {
        results.push({ name: v.name, model: String(v.body.model), status: 0, message: e instanceof Error ? e.message.slice(0, 160) : "error" });
      }
    }
    // Host and model-name check: each gateway host from AssemblyAI's docs and dashboard, with each
    // model name we have seen, sent as the smallest body. Shows which combination this account can use.
    const hosts = [
      { label: "llmgw.us", url: "https://llmgw.us.assemblyai.com/v1/chat/completions" },
      { label: "llm-gateway", url: "https://llm-gateway.assemblyai.com/v1/chat/completions" },
    ];
    const names = ["gemma-4-31b", "assemblyai-gemma-4-31b", "qwen3.5-4b-32k-fast"];
    for (const h of hosts) {
      for (const m of names) {
        try {
          const res = await fetch(h.url, {
            method: "POST",
            headers: { authorization: key, "content-type": "application/json" },
            body: JSON.stringify({ model: m, messages: [user] }),
          });
          const t = await res.text();
          results.push({ name: `Host ${h.label}, minimal`, model: m, status: res.status, message: t.slice(0, 160) });
        } catch (e) {
          results.push({ name: `Host ${h.label}, minimal`, model: m, status: 0, message: e instanceof Error ? e.message.slice(0, 160) : "error" });
        }
      }
    }
    return json({ results }, 200, cors);
  }

  if (body.action === "review") {
    const { data: admin } = await service.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
    if (!admin) return json({ error: "admins only" }, 403, cors);
    const id = String(body.id ?? "");
    const decision = String(body.decision ?? "");
    const patch: Record<string, unknown> = { reviewed_at: new Date().toISOString(), reviewed_by: userId };
    if (decision === "approve") patch.status = "approved";
    else if (decision === "reject") patch.status = "rejected";
    else if (decision === "edit") {
      const edited = String(body.body ?? "").trim();
      if (edited === "" || edited.length > MAX_BODY) return json({ error: "edited text needed" }, 400, cors);
      patch.body = edited;
      patch.status = "approved";
    } else return json({ error: "unknown decision" }, 400, cors);
    const { error } = await service.from("meaning_summaries").update(patch).eq("id", id);
    if (error) return json({ error: "could not update the draft" }, 500, cors);
    return json({ ok: true }, 200, cors);
  }

  return json({ error: "unknown action" }, 400, cors);
});
