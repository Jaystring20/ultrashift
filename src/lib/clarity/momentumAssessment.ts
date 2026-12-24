// Clarity to Momentum as guided steps. Every question from the five Momentum exercises is asked,
// one at a time, with a skip on each. Nothing from the worksheet is dropped.
//
// Storage: the same guided shape as the other stages, under the "momentum" stage key.
//   `${id}_answer`  an option key (choice steps), or "written" for an open question
//   `${id}_note`    the person's own words
// Open questions use the worksheet's own key as the id, so an earlier answer saved under
// e.g. "ex1_strength" is carried over into its step with no migration. The earlier worksheet
// keys stay in the database unchanged.

import { AssessmentItem } from "@/lib/clarity/assessment";
import { MOMENTUM_EXERCISES, momentumFieldKey } from "@/lib/clarity/momentumWorksheet";

const EXERCISE_NAME: Record<string, string> = {
  focus: "Choose your focus",
  ex1: "Exercise 1 · Personal clarity profile",
  ex2: "Exercise 2 · Current reality audit",
  ex3: "Exercise 3 · Priority and strategy canvas",
  ex4: "Exercise 4 · Momentum activation plan",
  ex5: "Exercise 5 · Clarity-to-momentum commitment",
};

// One starter line per open question, so the person has a way in. Chips are left out on purpose.
const STARTERS: Record<string, string> = {
  focus_situation: "The situation I will work on is",
  ex1_strength: "My strength here is",
  ex1_patterns: "A pattern that keeps showing up is",
  ex1_values: "What matters most to me here is",
  ex1_experience: "My past experience that shapes this is",
  ex1_output: "What I bring, and what I need to address, is",
  ex2_working: "What is working is, and what is not, is",
  ex2_assumptions: "I am assuming that",
  ex2_real_problem: "The real problem is",
  ex2_resources: "Help I can use is",
  ex2_constraints: "The constraint I must work around is",
  ex2_missing: "The information I still need is",
  ex2_gap: "The most important gap to close is",
  ex2_learned: "Now I understand that",
  ex3_outcome: "What I want is",
  ex3_gap: "What must change is",
  ex3_must_do: "I must do",
  ex3_should_stop: "I should stop or reduce",
  ex3_can_defer: "I can defer",
  ex3_milestones: "My three to five milestones, with dates, are",
  ex3_system: "What I will repeat, and how I will track it, is",
  ex3_will_stop: "What I will stop is",
  ex4_direction: "The outcome I am moving towards is",
  ex4_activation: "My first meaningful action is",
  ex4_consistency: "The action I will repeat each week is",
  ex4_measurement: "I will recognise progress when",
  ex4_adjustment: "When things stall, I will",
  ex4_next_48h: "In the next 48 hours I will",
  ex4_next_7d: "In the next 7 days I will",
  ex4_next_90d: "In the next 90 days I will",
  ex4_accountability: "Who holds me to it, and when we review, is",
  ex5_situation: "My situation, in one line, is",
  ex5_about_me: "What I now understand about myself is",
  ex5_about_situation: "What I now understand about my situation is",
  ex5_priority: "My strategic priority is",
  ex5_next_move: "My next move within 48 hours is",
  ex5_seven_day: "My seven-day commitment is",
  ex5_support: "My accountability partner or support is",
  ex5_review_date: "My review date is",
};

const openSteps: AssessmentItem[] = MOMENTUM_EXERCISES.flatMap((ex) =>
  ex.fields.map((f) => {
    const id = momentumFieldKey(ex.id, f.key);
    return {
      id,
      question: f.label,
      help: EXERCISE_NAME[ex.id],
      options: [],
      prompt: { starter: STARTERS[id] ?? "", chips: [] },
    };
  }),
);

// The focus area is a choice; the open question about the situation follows it.
const focusArea: AssessmentItem = {
  id: "focus_area",
  question: "Which area is this about?",
  help: EXERCISE_NAME.focus,
  options: [
    { key: "career", label: "Career", description: "My work, role or next move." },
    { key: "business", label: "Business", description: "What I build or sell." },
    { key: "personal", label: "Personal", description: "My health, money, home or learning." },
  ],
  prompt: { starter: "", chips: [] },
};

const insightFit: AssessmentItem = {
  id: "m1",
  question: "Does this sound like you?",
  help: "Your combined insight from Self, Situation and Strategy is above. Pick the answer that fits best.",
  options: [
    { key: "yes", label: "Yes, this is me", description: "It matches how I see myself right now." },
    { key: "partly", label: "Partly", description: "Some of it fits, and some does not." },
    { key: "no", label: "Not really", description: "It does not match me yet." },
  ],
  prompt: { starter: "What is missing or not quite right is", chips: [] },
};

const focusSituation = openSteps.find((s) => s.id === "focus_situation")!;
const rest = openSteps.filter((s) => s.id !== "focus_situation" && s.id !== "focus_area");

export const MOMENTUM_ITEMS: AssessmentItem[] = [insightFit, focusArea, focusSituation, ...rest];

// Six-step answers from the earlier version, carried over into the step they belong to.
// Each entry: the new step id, and the earlier step id it came from.
export const CARRY_OVER_FROM_SIX_STEP: { to: string; from: string }[] = [
  { to: "ex2_real_problem", from: "m3" },
  { to: "ex4_measurement", from: "m4" },
  { to: "ex4_activation", from: "m5" },
  { to: "ex5_support", from: "m6" },
];
