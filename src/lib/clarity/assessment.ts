// Stage 1 (Self-discovery: patterns, drivers and systems) as a guided assessment.
//
// Storage: each item writes two fields into stage_entries under the existing
// "frame" stage key, so unlocking and completion work the same as the other stages:
//   `${id}_answer`  the option key the person picked, or "skipped" / "not_sure"
//   `${id}_answer2` the second option key, only for items with maxPicks 2 (empty when none)
//   `${id}_note`    optional own words from the guided prompt
// Entries are append-only, so the latest version of each field is the current answer.
// For a two-pick item, `${id}_answer` always holds the first pick, so readers that only
// look at `${id}_answer` still get a valid option key.
// Completion is recorded by markStageComplete, as for every other stage.

export const ASSESSMENT_STAGE_KEY = "frame";

export const SKIPPED = "skipped";
export const NOT_SURE = "not_sure";
// Stored as the answer for an open prompt (an item with no options) once words are written.
export const WRITTEN = "written";

export interface AssessmentOption {
  key: string;
  label: string;
  description: string;
}

export interface AssessmentItem {
  id: string;
  question: string;
  help?: string;
  options: AssessmentOption[]; // 3 or 4
  maxPicks?: 1 | 2; // default 1. 2 lets the person pick up to two options
  // Option keys that stand alone (e.g. Balanced). Picking one clears the others, and picking
  // any other option clears it.
  exclusive?: string[];
  prompt: {
    starter: string; // shown as a sentence to finish, e.g. "The last time this happened, I ..."
    chips: string[]; // tappable words that add to the answer
  };
}

export interface ItemAnswer {
  answer?: string; // option key, SKIPPED or NOT_SURE; undefined means not yet answered
  answer2?: string; // second option key for maxPicks 2 items; undefined or "" when none
  note: string;
}

// What the parent saves for one item. Only the fields present are written.
export interface AnswerPatch {
  answer?: string;
  answer2?: string;
  note?: string;
}

export type Answers = Record<string, ItemAnswer>;

export const answerField = (itemId: string) => `${itemId}_answer`;
export const answer2Field = (itemId: string) => `${itemId}_answer2`;
export const noteField = (itemId: string) => `${itemId}_note`;

export const ASSESSMENT_ITEMS: AssessmentItem[] = [
  {
    id: "q1",
    question: "When a decision feels heavy, what do you usually do first?",
    help: "Think of a recent one.",
    options: [
      { key: "gather", label: "Gather more information", description: "I want to be sure before I move." },
      { key: "talk", label: "Talk it through", description: "I think better out loud with someone." },
      { key: "wait", label: "Wait and see", description: "I give it time to settle on its own." },
      { key: "act", label: "Act quickly", description: "I would rather decide and get it off my plate." },
    ],
    prompt: {
      starter: "The last time this happened, I",
      chips: ["felt", "wanted", "avoided", "checked", "waited"],
    },
  },
  {
    id: "q2",
    question: "When plans change without warning, how do you tend to react?",
    options: [
      { key: "adjust", label: "Adjust and move on", description: "Once I know the new plan, I am fine." },
      { key: "unsettled", label: "Feel unsettled, then adjust", description: "It takes me a while to find my footing." },
      { key: "cause", label: "Look for what went wrong", description: "I want to understand why it happened." },
      { key: "retreat", label: "Need time on my own", description: "I step back before I can think clearly." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "When my plans change, the first thing I notice is",
      chips: ["tension", "relief", "curiosity", "control", "fatigue"],
    },
  },
  {
    id: "q3",
    question: "What usually pushes your choices most?",
    help: "The need or feeling behind a decision.",
    options: [
      { key: "security", label: "Stability and security", description: "I want to know the ground is firm." },
      { key: "people", label: "Caring for people I love", description: "I choose what protects or helps them." },
      { key: "growth", label: "Growth and new challenges", description: "I want to become more than I am now." },
      { key: "fairness", label: "Fairness and doing what is right", description: "My choices need to match my values." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "What I most want to protect is",
      chips: ["my time", "my peace", "my family", "my future", "my freedom"],
    },
  },
  {
    id: "q4",
    question: "When you are stretched thin, what do you notice first?",
    options: [
      { key: "self_critical", label: "I am harder on myself", description: "Small mistakes start to feel like proof." },
      { key: "withdraw", label: "I pull away from people", description: "I cancel plans or go quiet." },
      { key: "distract", label: "I reach for distractions", description: "Screens, snacks or busyness help me switch off." },
      { key: "push", label: "I push harder", description: "I keep going until something gives." },
    ],
    prompt: {
      starter: "When I am stretched, I usually",
      chips: ["rest", "scroll", "snap", "work late", "go quiet", "ask for help"],
    },
  },
  {
    id: "q5",
    question: "Which kind of situation drains you most?",
    options: [
      { key: "crowds", label: "Large groups with little structure", description: "Too much going on and no clear shape." },
      { key: "solo", label: "Long stretches of working alone", description: "I miss contact and feedback." },
      { key: "unheard", label: "Conversations where I feel unheard", description: "I end up saying less than I mean." },
      { key: "open_loops", label: "Too many open loops", description: "Unfinished things keep pulling at my attention." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "The situation that drains me most is",
      chips: ["meetings", "waiting", "conflict", "uncertainty", "noise"],
    },
  },
  {
    id: "q6",
    question: "What helps most during a hard week?",
    help: "Pick the one you would reach for first.",
    options: [
      { key: "person", label: "Talking with someone I trust", description: "A short call can change the whole week." },
      { key: "routine", label: "A fixed routine", description: "A walk, a set bedtime or a regular meal." },
      { key: "notes", label: "Writing things down", description: "A list makes the week feel smaller." },
      { key: "space", label: "Time with no obligations", description: "A gap in the calendar to breathe." },
    ],
    prompt: {
      starter: "One small thing I could lean on is",
      chips: ["a walk", "a call", "sleep", "a list", "a quiet morning"],
    },
  },
  {
    id: "q7",
    question: "When you feel stuck, what usually helps?",
    options: [
      { key: "steps", label: "Breaking it into smaller steps", description: "One clear next move is enough." },
      { key: "change", label: "Changing my surroundings", description: "A different room or place shifts my thinking." },
      { key: "view", label: "Asking someone for their view", description: "An outside perspective loosens things." },
      { key: "sleep", label: "Sleeping on it", description: "Things look different after rest." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "When I am stuck, the next step I can take is",
      chips: ["one call", "a short walk", "a draft", "a deadline", "a clear no"],
    },
  },
  {
    id: "q8",
    question: "How would people who know you well describe how you decide?",
    options: [
      { key: "careful", label: "Careful, and slow to commit", description: "I want the full picture first." },
      { key: "quick", label: "Quick, and happy to commit early", description: "I trust my first read." },
      { key: "loyal", label: "Guided by loyalty to others", description: "I think about who will be affected." },
      { key: "principled", label: "Guided by principles first", description: "I decide by what I believe is right." },
    ],
    prompt: {
      starter: "The people close to me would probably say",
      chips: ["I think a lot", "I trust my gut", "I need certainty", "I follow my heart"],
    },
  },
];

export function isAnswered(answer: string | undefined): boolean {
  return answer !== undefined && answer !== "";
}

// Option keys the person has picked, in order (at most maxPicks). Skip, Not sure and
// written words are not picks.
export function picksOf(item: AssessmentItem, answer: ItemAnswer | undefined): string[] {
  if (!answer) return [];
  const keys = [answer.answer, answer.answer2].filter(
    (k): k is string =>
      isAnswered(k) && k !== SKIPPED && k !== NOT_SURE && k !== WRITTEN,
  );
  const known = keys.filter((k) => item.options.some((o) => o.key === k));
  return known.slice(0, item.maxPicks ?? 1);
}

// The picks after the person taps `key` on a two-pick item. Tapping a pick takes it back.
// A standalone option replaces every other pick. A normal option replaces a standalone one.
// A third normal pick is refused: the same list comes back unchanged.
export function togglePickKeys(item: AssessmentItem, picks: string[], key: string): string[] {
  const standalone = item.exclusive ?? [];
  if (picks.includes(key)) return picks.filter((k) => k !== key);
  if (standalone.includes(key)) return [key];
  const kept = picks.filter((k) => !standalone.includes(k));
  if (kept.length >= (item.maxPicks ?? 1)) return picks;
  return [...kept, key];
}

// The words for a list of picks, e.g. "Growth and learning and Family and care".
export function joinPickLabels(item: AssessmentItem, keys: string[]): string {
  return keys
    .map((k) => item.options.find((o) => o.key === k)?.label ?? k)
    .join(" and ");
}

// Adds a chip word to the end of the note, with a space when needed.
export function appendChip(note: string, chip: string): string {
  const base = note.replace(/\s+$/, "");
  if (base === "") return chip;
  return `${base} ${chip}`;
}

export interface StandOutLine {
  itemId: string;
  question: string;
  choice: string; // the label the person picked, or the labels of up to two picks joined
  words: string | null; // their own words, if they wrote any
}

// Two or three of the person's own choices, preferring ones where they also wrote something.
// Returned in question order.
export function standOut(
  items: AssessmentItem[],
  answers: Answers,
  max = 3,
): StandOutLine[] {
  const picked: StandOutLine[] = [];
  for (const item of items) {
    const a = answers[item.id];
    if (!a || !isAnswered(a.answer) || a.answer === SKIPPED || a.answer === NOT_SURE) continue;
    const keys = picksOf(item, a);
    if (keys.length === 0) continue;
    const words = a.note.trim();
    picked.push({
      itemId: item.id,
      question: item.question,
      choice: joinPickLabels(item, keys),
      words: words === "" ? null : words,
    });
  }
  const order = new Map(items.map((item, i) => [item.id, i]));
  const withWords = picked.filter((p) => p.words !== null);
  const withoutWords = picked.filter((p) => p.words === null);
  return [...withWords, ...withoutWords]
    .slice(0, max)
    .sort((x, y) => (order.get(x.itemId) ?? 0) - (order.get(y.itemId) ?? 0));
}
