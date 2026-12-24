// Printable Clarity to Momentum plan. Page one works alone as the thing someone pins up: the
// focus, the priority, the next move, the seven-day commitment, the support and the review date.
// The full answers follow, without repeating what page one already showed.
// Built in the browser from saved data. Approved summaries only.
import { jsPDF } from "jspdf";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { NOT_SURE, SKIPPED, WRITTEN, answer2Field, answerField, joinPickLabels, noteField, picksOf, type AssessmentItem } from "@/lib/clarity/assessment";
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_PARTS, partItems, partProgress } from "@/lib/clarity/momentumParts";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { createWriter, writeHeader, type Para } from "@/lib/clarity/pdfWriter";
import { SCOPE_TITLE, type ApprovedSummary } from "@/lib/clarity/meaningSummary";
import { loadPdfContext } from "@/lib/clarity/pdfContext";

export interface MomentumAnswer {
  question: string;
  choice: string | null; // what was picked, in words
  words: string | null; // the person's own words
  explored: boolean;
}

// One step's answer: the pick(s), the words, and any earlier answer kept under the bare id.
export function momentumAnswer(state: ClarityState, item: AssessmentItem): MomentumAnswer {
  const raw = latestValue(state, MOMENTUM_STAGE_KEY, answerField(item.id));
  const raw2 = latestValue(state, MOMENTUM_STAGE_KEY, answer2Field(item.id));
  const noteRaw = latestValue(state, MOMENTUM_STAGE_KEY, noteField(item.id));
  const earlier = latestValue(state, MOMENTUM_STAGE_KEY, item.id);
  const found = [noteRaw, earlier].find((v) => typeof v === "string" && v.trim() !== "");
  const words = typeof found === "string" ? found.trim() : null;

  let choice: string | null = null;
  if (raw === SKIPPED) choice = "Skipped";
  else if (raw === NOT_SURE) choice = "Not sure";
  else if (typeof raw === "string" && raw !== "" && raw !== WRITTEN) {
    const keys = picksOf(item, { answer: raw, answer2: typeof raw2 === "string" ? raw2 : undefined, note: "" });
    choice = keys.length > 0 ? joinPickLabels(item, keys) : null;
  }
  return { question: item.question, choice, words, explored: choice !== null || words !== null };
}

function itemFor(id: string): AssessmentItem | undefined {
  return MOMENTUM_ITEMS.find((i) => i.id === id);
}

// The six rows on page one. Each row combines the answers listed for it.
const PLAN_ROWS: { label: string; ids: string[] }[] = [
  { label: "My focus", ids: ["focus_area", "focus_situation"] },
  { label: "My strategic priority", ids: ["ex5_priority"] },
  { label: "My next move, within 48 hours", ids: ["ex5_next_move"] },
  { label: "My seven-day commitment", ids: ["ex5_seven_day"] },
  { label: "Who supports me", ids: ["ex5_support"] },
  { label: "My review date", ids: ["ex5_review_date"] },
];
const ON_PLAN = PLAN_ROWS.flatMap((r) => r.ids);

function fmt(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

interface PlanOptions {
  name?: string;
  logo?: string | null;
  summaries?: ApprovedSummary[];
  now?: Date;
}

export function buildMomentumOutcomePdf(state: ClarityState, opts: PlanOptions = {}): jsPDF {
  const now = opts.now ?? new Date();
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = createWriter(doc);

  // Page one: the plan on its own.
  writeHeader(w, {
    logo: opts.logo ?? null,
    name: opts.name ?? "",
    title: "My plan",
    subtitle: "Clarity to Momentum. Keep this page where you can see it. The full answers follow.",
    date: now,
  });

  for (const row of PLAN_ROWS) {
    const parts: string[] = [];
    const words: string[] = [];
    for (const id of row.ids) {
      const item = itemFor(id);
      if (!item) continue;
      const a = momentumAnswer(state, item);
      if (a.choice) parts.push(a.choice);
      if (a.words) words.push(a.words);
    }
    const paras: Para[] = [{ text: row.label, size: 9, bold: true, muted: true, gap: 1 }];
    if (parts.length > 0) paras.push({ text: parts.join(" · "), size: 13, gap: words.length ? 1 : 4 });
    else paras.push({ text: "Not answered yet", size: 12, muted: true, gap: 4 });
    if (words.length > 0) paras.push({ text: words.join(" "), size: 10, italic: true, muted: true, gap: 4 });
    w.block(paras, 3);
  }

  // Full answers: every step, not repeating page one. Starts on a new page.
  w.ensureSpace(1000);
  w.para({ text: "All my answers", size: 16, bold: true, gap: 2 });
  w.rule();

  const combined = (opts.summaries ?? []).find((s) => s.scope === "combined");
  if (combined) {
    w.block(
      [
        { text: `${SCOPE_TITLE.combined} (approved reading)`, size: 12, bold: true, gap: 2 },
        { text: combined.body, size: 11, gap: 0 },
      ],
      5,
    );
  }

  for (const part of MOMENTUM_PARTS) {
    const progress = partProgress(state, part);
    // The part heading travels with its first question, so it is never left alone at a page end.
    const heading: Para[] = [
      { text: part.title, size: 13, bold: true, gap: 0 },
      { text: `${progress.done} of ${progress.total} answered`, size: 9, muted: true, gap: 3 },
    ];
    const items = partItems(part).filter((item) => !ON_PLAN.includes(item.id));
    items.forEach((item, idx) => {
      const a = momentumAnswer(state, item);
      const paras: Para[] = idx === 0 ? [...heading] : [];
      paras.push({ text: a.question, size: 10, bold: true, gap: 1 });
      if (!a.explored) paras.push({ text: "Not answered yet", size: 11, muted: true, indent: 4, gap: 3 });
      else {
        if (a.choice) paras.push({ text: a.choice, size: 11, indent: 4, gap: a.words ? 1 : 3 });
        if (a.words) paras.push({ text: a.words, size: 11, italic: true, indent: 4, gap: 3 });
      }
      w.block(paras, 2);
    });
    if (items.length === 0) w.block(heading, 2);
    w.advance(3);
  }

  w.finish("Ultrashift Clarity Lab · Prepared for the participant named above");
  return doc;
}

// Downloads the plan with the participant's name, logo and approved summaries.
export async function downloadMomentumOutcomePdf(state: ClarityState): Promise<void> {
  const ctx = await loadPdfContext();
  const now = new Date();
  const doc = buildMomentumOutcomePdf(state, { name: ctx.name, logo: ctx.logo, summaries: ctx.summaries, now });
  doc.save(`clarity-to-momentum-${now.toISOString().slice(0, 10)}.pdf`);
}
