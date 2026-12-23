// Meaning reading: a short template reading for Self, Situation and Strategy, plus one
// combined insight across all three. Built only from the person's saved answers and
// their own words, quoted as written. Nothing is scored, diagnosed or stored.
//
// The reading is available once all five stages are complete: frame, personality and
// snapshot (Self), situation, and strategy. Until then, getMeaningReading returns null.
// Skipped, "not sure" and unanswered items are left out, never guessed. When a reading
// has no notes of its own, it says so, so the person knows it rests on their picks.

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
import {
  PERSONALITY_ITEMS,
  PERSONALITY_STAGE_KEY,
  STYLE_ITEMS,
  STYLE_NAMES,
} from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";

export interface MeaningReading {
  headline: string;
  quotes: string[];
  gap: string | null; // shown when the reading has no notes of its own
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

// Plain phrases for the option keys, so sentences read as the person would say them.
const CAUSE_PHRASE: Record<string, string> = {
  people: "other people",
  circumstances: "circumstances",
  myself: "yourself",
  system: "the way things are set up",
};
const CLARITY_PHRASE: Record<string, string> = {
  very_unclear: "very unclear",
  partly_clear: "partly clear",
  mostly_clear: "mostly clear",
  very_clear: "very clear",
};
const AIM_PHRASE: Record<string, string> = {
  new_role: "in a new role or income",
  skill: "able to do something new",
  stable: "more stable",
  relationship: "closer to the people who matter",
};
const TODAY_PHRASE: Record<string, string> = {
  stuck: "stuck",
  rebuilding: "rebuilding",
  moving: "moving",
  ready: "ready",
};
// A question to bring, tailored to the person's own pick. Falls back to a general one.
const STYLE_QUESTION: Record<string, string> = {
  drive: "Where does deciding quickly help you, and where does it leave the people involved behind?",
  spark: "Where does connecting with people give you energy, and where does it pull you off track?",
  steady: "Where does keeping things calm help you, and where do you avoid a hard conversation?",
  precise: "Where does your care for detail help you, and where does it slow you down?",
};
const CAUSE_QUESTION: Record<string, string> = {
  people: "What have the other people involved actually said or done?",
  circumstances: "Which small part of this is still in your control?",
  myself: "What is one thing you could start before you feel ready?",
  system: "Which rule or process is causing the delay, and who owns it?",
};
const AIM_QUESTION: Record<string, string> = {
  new_role: "What one piece of evidence would show you are ready for that role?",
  skill: "Which skill would you practise this week, and how will you know it worked?",
  stable: "Which money or health worry would you deal with first?",
  relationship: "Who is one person you could spend time with in the next two weeks?",
};

export function isMeaningReadingAvailable(state: ClarityState): boolean {
  return REQUIRED_STAGES.every((k) => Boolean(state.completed[k]));
}

function pickKeys(state: ClarityState, stageKey: string, items: AssessmentItem[], id: string): string[] {
  const item = items.find((i) => i.id === id);
  if (!item) return [];
  const a1 = latestValue(state, stageKey, answerField(id));
  const a2 = latestValue(state, stageKey, answer2Field(id));
  return picksOf(item, {
    answer: typeof a1 === "string" ? a1 : undefined,
    answer2: typeof a2 === "string" ? a2 : undefined,
    note: "",
  });
}

// The label the person picked for an item, or null when skipped, not sure or unanswered.
function pickLabel(state: ClarityState, stageKey: string, items: AssessmentItem[], id: string): string | null {
  const keys = pickKeys(state, stageKey, items, id);
  const item = items.find((i) => i.id === id);
  return item && keys.length > 0 ? joinPickLabels(item, keys) : null;
}

function firstKey(state: ClarityState, stageKey: string, items: AssessmentItem[], id: string): string | null {
  return pickKeys(state, stageKey, items, id)[0] ?? null;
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

function gapFor(quotes: string[]): string | null {
  return quotes.length === 0
    ? "No notes were written here, so this reading rests on your picks alone."
    : null;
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
  return best;
}

function selfReading(state: ClarityState): MeaningReading {
  const temperament = pickLabel(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS, "t1");
  const style = leadingStyle(state);
  const parts: string[] = [];
  if (temperament) parts.push(`your most natural temperament is ${temperament}`);
  if (style) parts.push(`you lean toward ${STYLE_NAMES[style].name} when you work with people`);
  const sentence = parts.length > 0 ? `${parts.join(", and ")}.` : "";
  const headline = sentence
    ? sentence.charAt(0).toUpperCase() + sentence.slice(1)
    : "Your self picture is not explored yet.";

  const quotes = [
    ...quotesFor(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS.map((i) => i.id)),
    ...quotesFor(state, SNAPSHOT_STAGE_KEY, SNAPSHOT_ITEMS.map((i) => i.id)),
  ].slice(0, MAX_QUOTES);

  return {
    headline,
    quotes,
    gap: gapFor(quotes),
    question: (style && STYLE_QUESTION[style]) ?? "Which part of this description do you recognise most, and which do you not?",
  };
}

function situationReading(state: ClarityState): MeaningReading {
  const clarity = firstKey(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l1");
  const cause = firstKey(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l2");
  let headline = "Your situation is not explored yet.";
  if (clarity && cause) {
    headline = `You see your situation as ${CLARITY_PHRASE[clarity] ?? clarity.replace(/_/g, " ")}, and you put the main cause down to ${CAUSE_PHRASE[cause] ?? cause.replace(/_/g, " ")}.`;
  } else if (clarity) {
    headline = `You see your situation as ${CLARITY_PHRASE[clarity] ?? clarity.replace(/_/g, " ")}.`;
  }

  const quotes = quotesFor(state, SITUATION_STAGE_KEY, SITUATION_ITEMS.map((i) => i.id));
  return {
    headline,
    quotes,
    gap: gapFor(quotes),
    question: (cause && CAUSE_QUESTION[cause]) ?? "What does the evidence show that your explanation does not yet cover?",
  };
}

function strategyReading(state: ClarityState): MeaningReading {
  const aim = firstKey(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g1");
  const today = firstKey(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g2");
  let headline = "Your strategy is not explored yet.";
  if (aim && today) {
    headline = `A year from now you want to be ${AIM_PHRASE[aim] ?? aim.replace(/_/g, " ")}, and today you describe yourself as ${TODAY_PHRASE[today] ?? today}.`;
  } else if (aim) {
    headline = `A year from now you want to be ${AIM_PHRASE[aim] ?? aim.replace(/_/g, " ")}.`;
  }

  const quotes = quotesFor(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS.map((i) => i.id));
  return {
    headline,
    quotes,
    gap: gapFor(quotes),
    question: (aim && AIM_QUESTION[aim]) ?? "Which one step could you take in the next two weeks toward that year?",
  };
}

// One insight across the three stages: how the person works, where the situation stands,
// and the year they are aiming for.
function combinedReading(state: ClarityState): MeaningReading {
  const style = leadingStyle(state);
  const clarity = firstKey(state, SITUATION_STAGE_KEY, SITUATION_ITEMS, "l1");
  const aim = firstKey(state, STRATEGY_STAGE_KEY, STRATEGY_ITEMS, "g1");
  let headline = "There are not enough answers yet for a combined insight.";
  if (style && clarity && aim) {
    headline = `You work as ${STYLE_NAMES[style].name}, you see your situation as ${CLARITY_PHRASE[clarity] ?? clarity.replace(/_/g, " ")}, and you are aiming to be ${AIM_PHRASE[aim] ?? aim.replace(/_/g, " ")}. The first step is the one that fits how you work.`;
  }

  return {
    headline,
    quotes: [],
    gap: null,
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
