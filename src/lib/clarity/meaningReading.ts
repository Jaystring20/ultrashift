// Meaning reading: a short template reading for Self, Situation and Strategy, plus one
// combined insight across all three. Built only from the person's saved answers and
// their own words, quoted as written. Nothing is scored, diagnosed or stored.
//
// The reading is available once all five stages are complete: frame, personality and
// snapshot (Self), situation, and strategy. Until then, getMeaningReading returns null.
// Skipped, "not sure" and unanswered items are left out, never guessed.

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
import { PERSONALITY_ITEMS, PERSONALITY_STAGE_KEY, STYLE_ITEMS, STYLE_NAMES } from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";

export interface MeaningReading {
  headline: string;
  quotes: string[];
  question: string;
}

export interface MeaningReadings {
  self: MeaningReading;
  situation: MeaningReading;
  strategy: MeaningReading;
  combined: MeaningReading;
}

const REQUIRED_STAGES = [
  ASSESSMENT_STAGE_KEY,
  PERSONALITY_STAGE_KEY,
  SNAPSHOT_STAGE_KEY,
  SITUATION_STAGE_KEY,
  STRATEGY_STAGE_KEY,
];

const MAX_QUOTES = 3;

export function isMeaningReadingAvailable(state: ClarityState): boolean {
  return REQUIRED_STAGES.every((k) => Boolean(state.completed[k]));
}

// The label the person picked for an item, or null when skipped, not sure or unanswered.
function pickLabel(state: ClarityState, stageKey: string, items: AssessmentItem[], id: string): string | null {
  const item = items.find((i) => i.id === id);
  if (!item) return null;
  const a1 = latestValue(state, stageKey, answerField(id));
  const a2 = latestValue(state, stageKey, answer2Field(id));
  const keys = picksOf(item, {
    answer: typeof a1 === "string" ? a1 : undefined,
    answer2: typeof a2 === "string" ? a2 : undefined,
    note: "",
  });
  return keys.length > 0 ? joinPickLabels(item, keys) : null;
}

// The person's own words for the given items, in order, quoted as written.
function quotesFor(state: ClarityState, stageKey: string, ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const raw = latestValue(state, stageKey, noteField(id));
    if (typeof raw === "string" && raw.trim() !== "") out.push(`"${raw.trim()}"`);
    if (out.length === MAX_QUOTES) break;
  }
  return out;
}

// Clarity Style the person leans toward most, from the style picks (ties keep question order).
function leadingStyle(state: ClarityState): string | null {
  const counts = new Map<string, number>();
  for (const item of STYLE_ITEMS) {
    const v = latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id));
    if (typeof v === "string" && v in STYLE_NAMES) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [key, count] of counts) {
    if (count > bestCount) {
      best = key;
      bestCount = count;
    }
  }
  return best ? STYLE_NAMES[best].name : null;
}

function selfReading(state: ClarityState): MeaningReading {
  const temperament = pickLabel(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS, "t1");
  const style = leadingStyle(state);
  const parts: string[] = [];
  if (temperament) parts.push(`Your most natural temperament is ${temperament}`);
  if (style) parts.push(`you lean toward ${style} when you work with people`);
  const sentence = parts.length > 0 ? `${parts.join(", and ")}.` : "";
  const headline = sentence ? sentence.charAt(0).toUpperCase() + sentence.slice(1) : "Your self picture is not explored yet.";

  const quotes = quotesFor(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS.map((i) => i.id)).concat(
    quotesFor(state, SNAPSHOT_STAGE_KEY, SNAPSHOT_ITEMS.map((i) => i.id)),
  ).slice(0, MAX_QUOTES);

  return {
    headline,
    quotes,
    question: "Which part of this description do you recognise most, and which do you not?",
  };
}

function situationReading(state: ClarityState): MeaningReading {
  const clarity = pickLabel(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l1");
  const cause = pickLabel(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l2");
  const headline =
    clarity && cause
      ? `You rate your situation as ${clarity.toLowerCase()}, and you believe the cause is ${cause.toLowerCase()}.`
      : clarity
        ? `You rate your situation as ${clarity.toLowerCase()}.`
        : "Your situation is not explored yet.";

  return {
    headline,
    quotes: quotesFor(state, SITUATION_STAGE_KEY, SITUATION_ITEMS.map((i) => i.id)),
    question: "What does the evidence show that your explanation does not yet cover?",
  };
}

function strategyReading(state: ClarityState): MeaningReading {
  const want = pickLabel(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g1");
  const today = pickLabel(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g2");
  const headline =
    want && today
      ? `A year from now you want: ${want}. Today, in one word, you describe yourself as: ${today}.`
      : want
        ? `A year from now you want: ${want}.`
        : "Your strategy is not explored yet.";

  return {
    headline,
    quotes: quotesFor(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS.map((i) => i.id)),
    question: "Which one step could you take in the next two weeks toward that year?",
  };
}

// One insight across the three stages: the self picture, the situation and the direction.
function combinedReading(state: ClarityState): MeaningReading {
  const style = leadingStyle(state);
  const clarity = pickLabel(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l1");
  const want = pickLabel(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g1");
  const headline =
    style && clarity && want
      ? `You lean toward ${style} when you work with people. Your situation is ${clarity.toLowerCase()}. Your year ahead is: ${want}. The next move starts from how you work.`
      : "There are not enough answers yet for a combined insight.";

  return {
    headline,
    quotes: [],
    question: "Given how you work, what is the first action you would actually start?",
  };
}

// The full reading, or null until Self, Situation and Strategy are all complete.
export function getMeaningReading(state: ClarityState): MeaningReadings | null {
  if (!isMeaningReadingAvailable(state)) return null;
  return {
    self: selfReading(state),
    situation: situationReading(state),
    strategy: strategyReading(state),
    combined: combinedReading(state),
  };
}
