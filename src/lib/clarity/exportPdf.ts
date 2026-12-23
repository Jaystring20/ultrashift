// PDF of a participant's own saved worksheets for one lens. Built in the browser
// from the saved data, so it needs no server call and no facilitator access.
// The PDF uses the latest saved version of each field, and each answer shows
// the date it was last saved.
//
// Guided assessments (Frame, Personality, Self Snapshot, Situation, Strategy) store their answers as
// `${itemId}_answer` and `${itemId}_note` under their own stage keys. Those stages
// are exported from the item definitions, so each question, the chosen option and
// the person's own words all appear. Stages without guided answers fall back to
// the older textarea fields.

import { jsPDF } from "jspdf";
import { LENSES, findStage, type FieldDef } from "@/lib/clarity/stages";
import { SCOPE_TITLE, fetchApprovedSummaries, type ApprovedSummary, type SummaryScope } from "@/lib/clarity/meaningSummary";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_STAGE_KEY,
  NOT_SURE,
  SKIPPED,
  WRITTEN,
  answer2Field,
  answerField,
  joinPickLabels,
  noteField,
  picksOf,
  type AssessmentItem,
  type ItemAnswer,
} from "@/lib/clarity/assessment";
import { PERSONALITY_ITEMS, PERSONALITY_PARTS, PERSONALITY_STAGE_KEY } from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";
import { NOT_EXPLORED, buildDiscoveryMap, selfLensComplete } from "@/lib/clarity/discoveryMap";

const MARGIN = 18;
const LINE = 6;

// Stage key -> the guided items that write to it.
const GUIDED_STAGES: Record<string, AssessmentItem[]> = {
  [ASSESSMENT_STAGE_KEY]: ASSESSMENT_ITEMS,
  [PERSONALITY_STAGE_KEY]: PERSONALITY_ITEMS,
  [SNAPSHOT_STAGE_KEY]: SNAPSHOT_ITEMS,
  [SITUATION_STAGE_KEY]: SITUATION_ITEMS,
  [STRATEGY_STAGE_KEY]: STRATEGY_ITEMS,
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// Latest saved timestamp across a stage's fields, or null when nothing is saved.
function lastSaved(state: ClarityState, stageKey: string): string | null {
  let latest: string | null = null;
  for (const id of Object.keys(state.entries)) {
    if (!id.startsWith(`${stageKey}.`)) continue;
    const versions = state.entries[id];
    const at = versions[versions.length - 1]?.savedAt;
    if (at && (!latest || at > latest)) latest = at;
  }
  return latest;
}

function fieldText(field: FieldDef, value: string | boolean | undefined): string {
  if (field.kind === "checkbox") return value ? "Yes" : "No";
  const text = typeof value === "string" ? value.trim() : "";
  return text || "Not answered yet";
}

// What the person picked for one guided item, in words. Two-pick items show both picks.
function choiceText(item: AssessmentItem, answer: string | boolean | undefined, answer2?: string | boolean): string {
  if (typeof answer !== "string" || answer === "") return "Not answered yet";
  if (answer === SKIPPED) return "Skipped";
  if (answer === NOT_SURE) return "Not sure";
  if (answer === WRITTEN) return "Written in own words";
  const stored: ItemAnswer = {
    answer,
    answer2: typeof answer2 === "string" ? answer2 : undefined,
    note: "",
  };
  const keys = picksOf(item, stored);
  return keys.length > 0 ? joinPickLabels(item, keys) : "Not answered yet";
}

// Returns the file name the PDF should be saved as, e.g. self-2026-12-20.pdf.
export function worksheetFileName(lensKey: string, today: Date = new Date()): string {
  const d = today.toISOString().slice(0, 10);
  return `${lensKey}-${d}.pdf`;
}

// Builds the PDF document for one lens without saving it, so it can be tested.
// Which lens an approved summary belongs to. The combined summary goes with Strategy.
const LENS_FOR_SCOPE: Record<SummaryScope, string> = {
  self: "self",
  situation: "situation",
  strategy: "strategy",
  combined: "strategy",
};

export function buildLensPdf(
  state: ClarityState,
  lensKey: string,
  now: Date = new Date(),
  summaries: ApprovedSummary[] = [],
): jsPDF {
  const lens = LENSES.find((l) => l.key === lensKey);
  if (!lens) throw new Error("Unknown lens");

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = doc.internal.pageSize.getWidth() - MARGIN * 2;
  let y = MARGIN;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const write = (text: string, opts: { size?: number; bold?: boolean; gap?: number } = {}) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 11);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const line of lines) {
      ensureSpace(LINE);
      doc.text(line, MARGIN, y);
      y += LINE * ((opts.size ?? 11) / 11);
    }
    y += opts.gap ?? 0;
  };

  write("Ultrashift Clarity Lab", { size: 10, gap: 2 });
  write(`${lens.label} worksheets`, { size: 18, bold: true, gap: 2 });
  write(`Exported ${fmtDate(now.toISOString())}`, { size: 9, gap: 6 });

  for (const stageKey of lens.stageKeys) {
    const stage = findStage(stageKey);
    if (!stage) continue;
    const saved = lastSaved(state, stageKey);
    if (!saved) continue; // Only worksheets with saved answers go in the PDF.

    ensureSpace(LINE * 3);
    write(stage.title, { size: 14, bold: true, gap: 1 });
    write(`Last saved ${fmtDate(saved)}`, { size: 9, gap: 3 });

    const guided = GUIDED_STAGES[stageKey];
    const hasGuidedAnswers =
      guided !== undefined &&
      guided.some((item) => latestValue(state, stageKey, answerField(item.id)) !== undefined);

    if (guided && hasGuidedAnswers) {
      // The personality step is written in its three parts, under the same names as the map.
      const groups: { title: string | null; items: AssessmentItem[] }[] =
        stageKey === PERSONALITY_STAGE_KEY
          ? PERSONALITY_PARTS.map((part) => ({ title: part.title, items: part.items }))
          : [{ title: null, items: guided }];
      for (const group of groups) {
      if (group.title) write(group.title, { size: 12, bold: true, gap: 1 });
      for (const item of group.items) {
        const answer = latestValue(state, stageKey, answerField(item.id));
        const answer2 = latestValue(state, stageKey, answer2Field(item.id));
        const note = latestValue(state, stageKey, noteField(item.id));
        write(item.question, { size: 10, bold: true });
        write(`Choice: ${choiceText(item, answer, answer2)}`, { size: 11 });
        if (typeof note === "string" && note.trim() !== "") {
          write(`In own words: ${note.trim()}`, { size: 11 });
        }
        y += 3;
      }
      }
    } else {
      for (const field of stage.fields) {
        const value = latestValue(state, stageKey, field.key);
        write(field.label, { size: 10, bold: true });
        write(fieldText(field, value), { size: 11, gap: 3 });
      }
    }
    y += 4;
  }

  // The discovery map joins the Self PDF once the whole Self lens is complete.
  if (lens.key === "self" && selfLensComplete(state)) {
    const map = buildDiscoveryMap(state);
    ensureSpace(LINE * 3);
    write("My discovery map", { size: 14, bold: true, gap: 1 });
    const temperament = map.balanced
      ? "Balanced: no one tendency stands out more than the others."
      : map.dominant
        ? `Most natural: ${map.dominant.label}.${map.secondary ? ` A second tendency also shows up: ${map.secondary.label}.` : ""}`
        : NOT_EXPLORED;
    write(temperament, { size: 11, gap: 3 });
    for (const section of map.sections) {
      write(section.title, { size: 11, bold: true, gap: 1 });
      for (const c of section.cards) {
        write(c.title, { size: 10, bold: true });
        const parts = c.explored
          ? [c.choice, c.note ? `In my own words: ${c.note}` : null].filter(Boolean).join(" · ")
          : NOT_EXPLORED;
        write(parts, { size: 11, gap: 2 });
      }
      y += 3;
    }
  }

  // Approved AI summaries only. Drafts and withdrawn text never reach the PDF.
  const mine = summaries.filter((x) => LENS_FOR_SCOPE[x.scope] === lensKey);
  if (mine.length > 0) {
    ensureSpace(20);
    write("AI summary (approved by your facilitator)", { size: 14, bold: true, gap: 1 });
    for (const x of mine) {
      write(SCOPE_TITLE[x.scope], { size: 10, bold: true });
      write(x.body, { size: 11, gap: 3 });
    }
  }

  return doc;
}

export async function exportLensPdf(state: ClarityState, lensKey: string): Promise<void> {
  // If the summaries cannot be loaded, the PDF still exports with the answers only.
  const summaries = await fetchApprovedSummaries().catch(() => [] as ApprovedSummary[]);
  const doc = buildLensPdf(state, lensKey, new Date(), summaries);
  doc.save(worksheetFileName(lensKey));
}
