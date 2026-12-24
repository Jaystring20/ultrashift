// Printable plan from Clarity to Momentum: the focus, the commitment, the 90-day plan, then every
// answer in full. Built in the browser from the saved data. An approved "Putting it together"
// summary is included only once it has been approved.
import { jsPDF } from "jspdf";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import {
  NOT_SURE,
  SKIPPED,
  WRITTEN,
  answer2Field,
  answerField,
  joinPickLabels,
  noteField,
  picksOf,
  type AssessmentItem,
} from "@/lib/clarity/assessment";
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_PARTS, partItems, partProgress } from "@/lib/clarity/momentumParts";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { createWriter } from "@/lib/clarity/pdfWriter";
import { SCOPE_TITLE, fetchApprovedSummaries, type ApprovedSummary } from "@/lib/clarity/meaningSummary";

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

const FOCUS_IDS = ["focus_area", "focus_situation"];
const COMMITMENT_IDS = [
  "ex5_situation",
  "ex5_about_me",
  "ex5_about_situation",
  "ex5_priority",
  "ex5_next_move",
  "ex5_seven_day",
  "ex5_support",
  "ex5_review_date",
];
const PLAN_IDS = [
  "ex4_direction",
  "ex4_activation",
  "ex4_consistency",
  "ex4_measurement",
  "ex4_next_48h",
  "ex4_next_7d",
  "ex4_next_90d",
  "ex4_accountability",
];

function itemFor(id: string): AssessmentItem | undefined {
  return MOMENTUM_ITEMS.find((i) => i.id === id);
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// Writes one answer block: the question in bold, then the choice and the person's own words.
function answerBlock(w: ReturnType<typeof createWriter>, a: MomentumAnswer): void {
  w.write(a.question, { size: 10, bold: true, gap: 1 });
  if (!a.explored) {
    w.write("Not answered yet", { size: 11, gap: 3, indent: 4 });
    return;
  }
  if (a.choice) w.write(a.choice, { size: 11, indent: 4 });
  if (a.words) w.write(`In my own words: ${a.words}`, { size: 11, indent: 4, gap: 0 });
  w.advance(3);
}

export function buildMomentumOutcomePdf(
  state: ClarityState,
  now: Date = new Date(),
  summaries: ApprovedSummary[] = [],
): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = createWriter(doc);

  w.write("Ultrashift Clarity Lab", { size: 10, gap: 2 });
  w.write("Clarity to Momentum", { size: 20, bold: true, gap: 1 });
  w.write("My plan and commitment", { size: 13, gap: 1 });
  w.write(`Exported ${fmtDate(now)}`, { size: 9, gap: 6 });

  const section = (title: string, ids: string[]) => {
    w.ensureSpace(20);
    w.write(title, { size: 14, bold: true, gap: 2 });
    for (const id of ids) {
      const item = itemFor(id);
      if (!item) continue;
      answerBlock(w, momentumAnswer(state, item));
    }
    w.advance(4);
  };

  section("My focus", FOCUS_IDS);
  section("My commitment", COMMITMENT_IDS);
  section("My 90-day plan", PLAN_IDS);

  const combined = summaries.find((s) => s.scope === "combined");
  if (combined) {
    w.ensureSpace(20);
    w.write(`${SCOPE_TITLE.combined} (approved reading)`, { size: 14, bold: true, gap: 2 });
    w.write(combined.body, { size: 11, gap: 4 });
  }

  // Every answer in full, part by part, so nothing is left out of the printed copy.
  w.ensureSpace(20);
  w.write("All my answers", { size: 14, bold: true, gap: 2 });
  for (const part of MOMENTUM_PARTS) {
    const progress = partProgress(state, part);
    w.ensureSpace(14);
    w.write(`${part.title}`, { size: 12, bold: true, gap: 0 });
    w.write(`${progress.done} of ${progress.total} answered`, { size: 9, gap: 3 });
    for (const item of partItems(part)) {
      answerBlock(w, momentumAnswer(state, item));
    }
    w.advance(3);
  }

  w.write("Only what you have chosen or written is shown. You can change any answer in Clarity to Momentum.", {
    size: 8,
    gap: 0,
  });
  return doc;
}

// Downloads the plan. Approved summaries are included only once approved.
export async function downloadMomentumOutcomePdf(state: ClarityState): Promise<void> {
  const summaries = await fetchApprovedSummaries().catch(() => [] as ApprovedSummary[]);
  const now = new Date();
  const doc = buildMomentumOutcomePdf(state, now, summaries);
  doc.save(`clarity-to-momentum-${now.toISOString().slice(0, 10)}.pdf`);
}
