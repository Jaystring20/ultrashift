// Turns one participant's saved answers into rows a facilitator can read.
// Guided answers are stored as option keys (`${id}_answer`), an optional second pick
// (`${id}_answer2`) and the person's own words (`${id}_note`). This maps them back to
// the question and the option labels, and keeps older free-text worksheet answers.

import type { ClarityState } from "@/lib/clarity/store";
import { latestValue } from "@/lib/clarity/store";
import { STAGES, findStage } from "@/lib/clarity/stages";
import { ASSESSMENT_ITEMS, SKIPPED, NOT_SURE, WRITTEN, type AssessmentItem } from "@/lib/clarity/assessment";
import { PERSONALITY_ITEMS } from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS } from "@/lib/clarity/snapshotAssessment";
import { SITUATION_ITEMS } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS } from "@/lib/clarity/strategyAssessment";
import { MOMENTUM_EXERCISES, momentumFieldKey } from "@/lib/clarity/momentumWorksheet";

export const GUIDED_ITEMS_BY_STAGE: Record<string, AssessmentItem[]> = {
  frame: ASSESSMENT_ITEMS,
  personality: PERSONALITY_ITEMS,
  snapshot: SNAPSHOT_ITEMS,
  situation: SITUATION_ITEMS,
  strategy: STRATEGY_ITEMS,
};

export interface FacilitatorRow {
  label: string;
  answer: string | null; // null means not answered
  note: string | null;
  kind: "guided" | "written" | "other";
}

const SPECIAL: Record<string, string> = {
  [SKIPPED]: "Skipped",
  [NOT_SURE]: "Not sure",
  [WRITTEN]: "Written in own words",
};

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t ? t : null;
}

function labelFor(item: AssessmentItem, value: string): string {
  if (SPECIAL[value]) return SPECIAL[value];
  return item.options.find((o) => o.key === value)?.label ?? value;
}

function guidedRow(state: ClarityState, stageKey: string, item: AssessmentItem): FacilitatorRow {
  const first = text(latestValue(state, stageKey, `${item.id}_answer`));
  const second = text(latestValue(state, stageKey, `${item.id}_answer2`));
  const note = text(latestValue(state, stageKey, `${item.id}_note`));
  const picks = [first, second].filter((v): v is string => Boolean(v)).map((v) => labelFor(item, v));
  const answer = picks.length ? picks.join(" + ") : null;
  return { label: item.question, answer, note, kind: "guided" };
}

// Older free-text worksheet fields (for example "pattern" or "gap").
function writtenRows(state: ClarityState, stageKey: string, handled: Set<string>): FacilitatorRow[] {
  const stage = findStage(stageKey);
  if (!stage) return [];
  return stage.fields
    .filter((f) => !handled.has(f.key))
    .map((f) => ({
      label: f.label,
      answer: text(latestValue(state, stageKey, f.key)),
      note: null,
      kind: "written" as const,
    }));
}

// Every saved key under a stage that the rows above did not cover, shown under its raw name.
function leftoverRows(state: ClarityState, stageKey: string, covered: Set<string>): FacilitatorRow[] {
  const prefix = `${stageKey}.`;
  return Object.keys(state.entries)
    .filter((k) => k.startsWith(prefix) && !covered.has(k.slice(prefix.length)))
    .map((k) => k.slice(prefix.length))
    .sort()
    .map((key) => ({
      label: key.replace(/_/g, " "),
      answer: text(latestValue(state, stageKey, key)),
      note: null,
      kind: "other" as const,
    }));
}

export function rowsForStage(state: ClarityState, stageKey: string): FacilitatorRow[] {
  if (stageKey === "momentum") {
    return MOMENTUM_EXERCISES.flatMap((ex) =>
      ex.fields.map((f) => {
        const key = momentumFieldKey(ex.id, f.key);
        return {
          label: `${ex.title}: ${f.label}`,
          answer: text(latestValue(state, stageKey, key)),
          note: null,
          kind: "written" as const,
        };
      }),
    );
  }

  const items = GUIDED_ITEMS_BY_STAGE[stageKey] ?? [];
  const guided = items.map((item) => guidedRow(state, stageKey, item));
  const covered = new Set<string>();
  for (const item of items) {
    covered.add(`${item.id}_answer`);
    covered.add(`${item.id}_answer2`);
    covered.add(`${item.id}_note`);
  }
  const written = writtenRows(state, stageKey, covered);
  for (const f of findStage(stageKey)?.fields ?? []) covered.add(f.key);
  const rest = leftoverRows(state, stageKey, covered);
  return [...guided, ...written, ...rest];
}

// The few answers a facilitator should read before the one-on-one, in order.
export const HIGHLIGHTS: { stageKey: string; key: string }[] = [
  { stageKey: "welcome", key: "clarity_focus" },
  { stageKey: "frame", key: "q1" },
  { stageKey: "personality", key: "t1" },
  { stageKey: "situation", key: "l2" },
  { stageKey: "strategy", key: "g3" },
  { stageKey: "strategy", key: "g5" },
  { stageKey: "strategy", key: "g6" },
];

export function highlightRows(state: ClarityState): FacilitatorRow[] {
  return HIGHLIGHTS.flatMap(({ stageKey, key }) => {
    if (stageKey === "welcome") {
      return [{ label: "What they want clarity about", answer: text(latestValue(state, "welcome", "clarity_focus")), note: null, kind: "written" as const }];
    }
    const item = (GUIDED_ITEMS_BY_STAGE[stageKey] ?? []).find((i) => i.id === key);
    return item ? [guidedRow(state, stageKey, item)] : [];
  });
}

export function stageLabel(stageKey: string): string {
  return STAGES.find((s) => s.key === stageKey)?.title ?? stageKey;
}
