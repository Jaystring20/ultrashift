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
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";

export const GUIDED_ITEMS_BY_STAGE: Record<string, AssessmentItem[]> = {
  frame: ASSESSMENT_ITEMS,
  personality: PERSONALITY_ITEMS,
  snapshot: SNAPSHOT_ITEMS,
  situation: SITUATION_ITEMS,
  strategy: STRATEGY_ITEMS,
  momentum: MOMENTUM_ITEMS,
};

// answered: a real choice or written words. skipped / not_sure: the person passed on it.
// unanswered: nothing saved yet.
export type RowStatus = "answered" | "skipped" | "not_sure" | "unanswered";

export interface FacilitatorRow {
  label: string;
  answer: string | null; // null means not answered
  note: string | null;
  kind: "guided" | "written" | "other";
  status: RowStatus;
  // true for the questions the participant is asked now (these are counted).
  // false for older worksheet fields, which are shown only when they hold an answer.
  asked: boolean;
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
  const label = item.question;
  const picks = [first, second]
    .filter((v): v is string => Boolean(v) && v !== SKIPPED && v !== NOT_SURE)
    .map((v) => labelFor(item, v));
  if (picks.length) {
    return { label, answer: picks.join(" + "), note, kind: "guided", status: "answered", asked: true };
  }
  if (first === SKIPPED) return { label, answer: SPECIAL[SKIPPED], note, kind: "guided", status: "skipped", asked: true };
  if (first === NOT_SURE) return { label, answer: SPECIAL[NOT_SURE], note, kind: "guided", status: "not_sure", asked: true };
  if (first === WRITTEN) return { label, answer: SPECIAL[WRITTEN], note, kind: "guided", status: "answered", asked: true };
  return { label, answer: null, note, kind: "guided", status: "unanswered", asked: true };
}

// Older free-text worksheet fields (for example "pattern" or "gap").
// currentForm: the stage has no guided questions, so its form fields are what is asked now.
function writtenRows(
  state: ClarityState,
  stageKey: string,
  handled: Set<string>,
  currentForm: boolean,
): FacilitatorRow[] {
  const stage = findStage(stageKey);
  if (!stage) return [];
  const rows = stage.fields
    .filter((f) => !handled.has(f.key))
    .map((f) => {
      const answer = text(latestValue(state, stageKey, f.key));
      return {
        label: f.label,
        answer,
        note: null,
        kind: "written" as const,
        status: answer ? ("answered" as const) : ("unanswered" as const),
        asked: currentForm,
      };
    });
  // Older fields appear only when they hold an answer.
  return currentForm ? rows : rows.filter((r) => r.answer !== null);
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
      status: "answered" as const,
      asked: false,
    }))
    .filter((r) => r.answer !== null);
}

// One Momentum step as a row. A step not yet saved again shows the earlier worksheet answer.
export function stepRow(state: ClarityState, stageKey: string, item: AssessmentItem): FacilitatorRow {
  const row = guidedRow(state, stageKey, item);
  if (row.status !== "unanswered" || item.options.length > 0) return row;
  const earlier = text(latestValue(state, stageKey, item.id));
  return earlier
    ? { label: row.label, answer: earlier, note: null, kind: "written" as const, status: "answered" as const, asked: true }
    : row;
}

// A single guided item from any stage, as a row. Null when the item is not defined.
export function itemRow(state: ClarityState, stageKey: string, itemId: string): FacilitatorRow | null {
  const item = (GUIDED_ITEMS_BY_STAGE[stageKey] ?? []).find((i) => i.id === itemId);
  if (!item) return null;
  return stageKey === "momentum" ? stepRow(state, stageKey, item) : guidedRow(state, stageKey, item);
}

export function rowsForStage(state: ClarityState, stageKey: string): FacilitatorRow[] {
  if (stageKey === "momentum") return MOMENTUM_ITEMS.map((item) => stepRow(state, stageKey, item));

  const items = GUIDED_ITEMS_BY_STAGE[stageKey] ?? [];
  const guided = items.map((item) => guidedRow(state, stageKey, item));
  const covered = new Set<string>();
  for (const item of items) {
    covered.add(`${item.id}_answer`);
    covered.add(`${item.id}_answer2`);
    covered.add(`${item.id}_note`);
  }
  const written = writtenRows(state, stageKey, covered, items.length === 0);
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
      const answer = text(latestValue(state, "welcome", "clarity_focus"));
      return [{
        label: "What they want clarity about",
        answer,
        note: null,
        kind: "written" as const,
        status: answer ? ("answered" as const) : ("unanswered" as const),
        asked: true,
      }];
    }
    const item = (GUIDED_ITEMS_BY_STAGE[stageKey] ?? []).find((i) => i.id === key);
    return item ? [guidedRow(state, stageKey, item)] : [];
  });
}

export function stageLabel(stageKey: string): string {
  return STAGES.find((s) => s.key === stageKey)?.title ?? stageKey;
}
