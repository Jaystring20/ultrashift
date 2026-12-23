// Client side of the AI meaning summary (DRAFT). Builds only the input the summary needs:
// the question, the option label the person chose, and their own note. Nothing else from
// their record (no name, contact details or other stages) is included.
//
// The template reading stays the fallback. Only an approved summary is shown to the
// participant or used in the PDF.

import { supabase } from "@/lib/supabase";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_STAGE_KEY,
  answer2Field,
  answerField,
  joinPickLabels,
  noteField,
  picksOf,
  type AssessmentItem,
} from "@/lib/clarity/assessment";
import { PERSONALITY_ITEMS, PERSONALITY_STAGE_KEY } from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";

export type SummaryScope = "self" | "situation" | "strategy" | "combined";

export const SCOPE_TITLE: Record<SummaryScope, string> = {
  self: "Self",
  situation: "Situation",
  strategy: "Strategy",
  combined: "Putting it together",
};

// Shown to the participant before any summary is made. Must be accepted once.
export const CONSENT_TEXT =
  "Your answers and the notes you wrote will be sent to AssemblyAI, which passes them to the Claude model " +
  "(by Anthropic) to write a short summary. AssemblyAI says it keeps no copy of the text of these requests or replies, only usage records, " +
  "and does not use them for training. A copy of the summary is kept in Ultrashift's database until it is withdrawn or deleted. " +
  "Your name, account details and contact details are not sent, and email addresses, phone numbers and links are removed from notes. " +
  "Please do not write names in your notes, because names are not removed automatically. " +
  "Your facilitator reviews each summary before you see it. You can always use the template reading instead.";

const STAGE_FOR_SCOPE: Record<Exclude<SummaryScope, "combined">, { key: string; items: AssessmentItem[] }[]> = {
  self: [
    { key: ASSESSMENT_STAGE_KEY, items: ASSESSMENT_ITEMS },
    { key: PERSONALITY_STAGE_KEY, items: PERSONALITY_ITEMS },
    { key: SNAPSHOT_STAGE_KEY, items: SNAPSHOT_ITEMS },
  ],
  situation: [{ key: SITUATION_STAGE_KEY, items: SITUATION_ITEMS }],
  strategy: [{ key: STRATEGY_STAGE_KEY, items: STRATEGY_ITEMS }],
};

// One line per answered question: the question, the chosen label, and the person's note.
function linesFor(state: ClarityState, stageKey: string, items: AssessmentItem[]): string[] {
  const lines: string[] = [];
  for (const item of items) {
    const a1 = latestValue(state, stageKey, answerField(item.id));
    const a2 = latestValue(state, stageKey, answer2Field(item.id));
    const keys = picksOf(item, {
      answer: typeof a1 === "string" ? a1 : undefined,
      answer2: typeof a2 === "string" ? a2 : undefined,
      note: "",
    });
    const raw = latestValue(state, stageKey, noteField(item.id));
    const note = typeof raw === "string" && raw.trim() !== "" ? raw.trim() : null;
    if (keys.length === 0 && !note) continue; // skipped, not sure or unanswered: left out
    const picked = keys.length > 0 ? joinPickLabels(item, keys) : "no pick";
    lines.push(`Question: ${item.question}\nChoice: ${picked}${note ? `\nNote (their words): ${note}` : ""}`);
  }
  return lines;
}

// The model input for one scope. Empty string when there is nothing to summarise.
export function buildSummaryInput(state: ClarityState, scope: SummaryScope): string {
  if (scope === "combined") {
    // The combined insight uses the three picks only, never the notes.
    const lines: string[] = [];
    for (const [stageKey, items, id] of [
      [PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS, "t1"],
      [SITUATION_STAGE_KEY, SITUATION_ITEMS, "l1"],
      [STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g1"],
    ] as const) {
      const item = items.find((i) => i.id === id);
      const a1 = latestValue(state, stageKey, answerField(id));
      const keys = item && typeof a1 === "string" ? picksOf(item, { answer: a1, answer2: undefined, note: "" }) : [];
      if (item && keys.length > 0) lines.push(`Question: ${item.question}\nChoice: ${joinPickLabels(item, keys)}`);
    }
    return lines.join("\n\n");
  }
  return STAGE_FOR_SCOPE[scope]
    .flatMap(({ key, items }) => linesFor(state, key, items))
    .join("\n\n");
}

// Records the participant's consent. Needed once, before any summary is made.
export async function recordConsent(): Promise<void> {
  const { error } = await supabase.functions.invoke("meaning-summary", {
    body: { action: "consent", consentText: CONSENT_TEXT },
  });
  if (error) throw error;
}

// Asks for a summary. Returns the approved text, a draft (not yet shown), or "unavailable".
export async function requestSummary(
  scope: SummaryScope,
  input: string,
): Promise<{ status: "approved" | "draft" | "unavailable" | "rejected"; body: string | null }> {
  const { data, error } = await supabase.functions.invoke("meaning-summary", {
    body: { action: "generate", scope, input },
  });
  if (error) throw error;
  return data as { status: "approved" | "draft" | "unavailable" | "rejected"; body: string | null };
}

export interface ApprovedSummary {
  scope: SummaryScope;
  body: string;
}

// The participant's approved summaries (RLS returns only approved rows for them).
export async function fetchApprovedSummaries(): Promise<ApprovedSummary[]> {
  const { data, error } = await supabase
    .from("meaning_summaries")
    .select("scope, body, version")
    .eq("status", "approved")
    .order("version", { ascending: false });
  if (error) throw error;
  const seen = new Set<string>();
  const out: ApprovedSummary[] = [];
  for (const row of data ?? []) {
    if (seen.has(row.scope)) continue; // newest version per scope
    seen.add(row.scope);
    out.push({ scope: row.scope as SummaryScope, body: row.body as string });
  }
  return out;
}

// Whether the participant has recorded consent.
export async function hasConsent(): Promise<boolean> {
  const { data, error } = await supabase.from("meaning_summary_consent").select("participant_id").maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function withdrawConsent(): Promise<void> {
  const { error } = await supabase.functions.invoke("meaning-summary", { body: { action: "withdraw" } });
  if (error) throw error;
}

export interface SummaryDraft {
  id: string;
  scope: SummaryScope;
  version: number;
  body: string;
  status: "draft" | "approved" | "rejected";
}

// Admins only (RLS): every draft for one participant.
export async function listDraftsFor(participantId: string): Promise<SummaryDraft[]> {
  const { data, error } = await supabase
    .from("meaning_summaries")
    .select("id, scope, version, body, status")
    .eq("participant_id", participantId)
    .order("scope")
    .order("version", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SummaryDraft[];
}

export async function reviewSummary(id: string, decision: "approve" | "edit" | "reject", body?: string): Promise<void> {
  const { error } = await supabase.functions.invoke("meaning-summary", {
    body: { action: "review", id, decision, body },
  });
  if (error) throw error;
}
