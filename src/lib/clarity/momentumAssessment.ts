// Clarity to Momentum as guided steps. Every question from the five Momentum exercises is kept.
// Each one has specific tap options, so it is quick to answer, plus a note for the person's own
// words. Skip and Not sure stay on every step.
//
// Storage: the same guided shape as the other stages, under the "momentum" stage key.
//   `${id}_answer`  the option key picked, or "written" when the answer is only in words
//   `${id}_note`    the person's own words
// Each step keeps the worksheet's own key as its id, so an earlier answer saved under e.g.
// "ex1_strength" carries over into its step with no migration. Earlier keys stay in the database.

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

type Choice = [key: string, label: string];

// The specific choices for each question. Labels are short enough to tap.
const OUTCOMES: Choice[] = [
  ["income", "More income"], ["time", "More time"], ["role", "A new skill or role"],
  ["stability", "Stability"], ["relationships", "Better relationships"], ["growth", "Growth in my business"],
];
const NEXT_48H: Choice[] = [
  ["message", "Send one message"], ["plan", "Outline the plan"], ["book", "Book the review"],
  ["cancel", "Cancel one commitment"], ["start", "Start the first task"],
];
const SEVEN_DAY: Choice[] = [
  ["milestone_draft", "Draft the first milestone"], ["hold_review", "Hold the first review"],
  ["repeat3", "Repeat the habit three times"], ["decide", "Make one decision"],
];
const SUPPORT: Choice[] = [
  ["partner", "Accountability partner, weekly"], ["mentor", "Mentor, fortnightly"],
  ["facilitator", "Facilitator, monthly"], ["self", "Myself, on a fixed weekly day"],
];

const CHOICES: Record<string, Choice[]> = {
  // Exercise 1: Personal clarity profile
  ex1_strength: [["skill", "A skill I have proven"], ["people", "People who back me"], ["resources", "Money, time or tools"], ["win", "A past win I can repeat"]],
  ex1_patterns: [["avoid", "Avoiding the hard conversation"], ["stop_start", "Starting strong, then stopping"], ["certainty", "Waiting for certainty"], ["overcommit", "Saying yes to too much"], ["alone", "Doing it alone"]],
  ex1_values: [["security", "Security"], ["freedom", "Freedom"], ["growth", "Growth"], ["family", "Family or care"], ["respect", "Respect or recognition"], ["impact", "Impact"]],
  ex1_experience: [["failure", "A past setback"], ["success", "A past success"], ["training", "Training I was given"], ["early", "An early lesson from home"]],
  ex1_output: [["energy", "I bring energy, I need structure"], ["skill", "I bring skill, I need people"], ["ideas", "I bring ideas, I need follow-through"], ["care", "I bring care, I need boundaries"]],
  // Exercise 2: Current reality audit
  ex2_working: [["progress", "Progress I can measure"], ["people", "People who support me"], ["base", "A steady income or base"], ["little", "Not much yet"]],
  ex2_assumptions: [["expected", "Others expect me to know already"], ["easier", "It will get easier on its own"], ["no_help", "I cannot ask for help"], ["outside", "Others decide my outcome"], ["perfect", "I need perfect information first"]],
  ex2_real_problem: [["priority", "Unclear priority"], ["capacity", "Not enough capacity"], ["fear", "Fear of the outcome"], ["skill", "A missing skill"], ["resource", "A missing resource or people"]],
  ex2_resources: [["mentor", "A mentor or coach"], ["peers", "Friends or a peer group"], ["money", "Money or tools"], ["training", "A course or training"], ["time", "Time I can free up"]],
  ex2_constraints: [["time", "Time"], ["money", "Money"], ["family", "Family duties"], ["health", "Health"], ["place", "Location"], ["work", "Commitments at work"]],
  ex2_missing: [["numbers", "The numbers"], ["others", "What others think"], ["options", "Options and their costs"], ["demand", "Market demand"], ["self", "What I truly prefer"]],
  ex2_gap: [["skill", "Skill"], ["money", "Money"], ["time", "Time"], ["confidence", "Confidence"], ["network", "Network"], ["decision", "A decision"]],
  ex2_learned: [["clearer", "My priority is clearer"], ["smaller", "The problem is smaller than I thought"], ["bigger", "The problem is bigger than I thought"], ["sooner", "I need help sooner"], ["options", "I have more options"]],
  // Exercise 3: Priority and strategy canvas
  ex3_outcome: OUTCOMES,
  ex3_gap: [["routine", "My routine"], ["skill", "My skill"], ["income", "My income"], ["relationships", "My relationships"], ["decisions", "My decisions"]],
  ex3_must_do: [["priority", "Finish one priority"], ["help", "Ask for help"], ["money_plan", "Make the money plan"], ["habit", "Start the daily habit"], ["hard_talk", "Have the hard conversation"]],
  ex3_should_stop: [["yes_all", "Saying yes to everything"], ["messages", "Checking messages all day"], ["low_return", "Low-return projects"], ["overthink", "Overthinking"], ["compare", "Comparing myself"]],
  ex3_can_defer: [["nice", "Nice-to-have projects"], ["purchase", "A big purchase"], ["course", "Another course"], ["redesign", "Redesigning things"], ["meetings", "Non-urgent meetings"]],
  ex3_milestones: [["plan_2w", "A written plan in two weeks"], ["result_30d", "A first result in 30 days"], ["talk_7d", "A conversation in seven days"], ["decision_14d", "A decision in 14 days"], ["win_month", "A small win this month"]],
  ex3_system: [["weekly_review", "A weekly review"], ["daily_block", "A daily 20-minute block"], ["check_in", "A standing check-in"], ["tracker", "A tracker I update"], ["money_day", "A fixed money day"]],
  ex3_will_stop: [["late", "Working late every night"], ["reactive", "Reacting to messages"], ["drain", "Projects that drain me"], ["doubt", "Self-doubt loops"]],
  // Exercise 4: Momentum activation plan
  ex4_direction: OUTCOMES,
  ex4_activation: [["message", "Send one message"], ["book", "Book one session"], ["plan", "Write the plan"], ["task", "Finish one task"], ["review", "Ask for one review"]],
  ex4_consistency: [["weekly_review", "A 30-minute weekly review"], ["three_sessions", "Three focused sessions"], ["outreach", "One outreach a week"], ["deliverable", "One deliverable a week"]],
  ex4_measurement: [["number", "A number I track"], ["milestone", "A milestone met"], ["feedback", "Feedback from someone"], ["streak", "A habit streak"], ["decision", "A decision made"]],
  ex4_adjustment: [["step", "Change the step"], ["help", "Ask for help"], ["scope", "Cut the scope"], ["coach", "Review with my coach"], ["rest", "Rest, then restart"]],
  ex4_next_48h: NEXT_48H,
  ex4_next_7d: SEVEN_DAY,
  ex4_next_90d: [["milestone", "Reach the first big milestone"], ["system", "Have a working system"], ["result", "Show one measurable result"], ["next_phase", "Decide the next phase"]],
  ex4_accountability: SUPPORT,
  // Exercise 5: Commitment
  ex5_situation: [["stuck", "Stuck"], ["rebuilding", "Rebuilding"], ["moving", "Moving"], ["ready", "Ready for a bigger step"]],
  ex5_about_me: [["pattern", "My pattern is clear"], ["strength", "My strength is clear"], ["value", "My value is clear"], ["structure", "I need structure"], ["people", "I need people"]],
  ex5_about_situation: [["clearer", "The problem is clearer"], ["fixable", "It is more fixable"], ["bigger", "It is bigger than I thought"], ["facts", "I need more facts"]],
  ex5_priority: OUTCOMES,
  ex5_next_move: NEXT_48H,
  ex5_seven_day: SEVEN_DAY,
  ex5_support: SUPPORT,
  ex5_review_date: [["7d", "In seven days"], ["14d", "In 14 days"], ["30d", "In 30 days"], ["set", "A date I set today"]],
};

const WORKSHEET_FIELDS = MOMENTUM_EXERCISES.flatMap((ex) =>
  ex.fields.map((f) => ({ id: momentumFieldKey(ex.id, f.key), label: f.label, exercise: ex.id })),
);

// One step per worksheet question. The focus area is first; its choices come from the worksheet.
// Questions where more than one answer can be true. The person picks up to two.
const MULTI_PICK: string[] = ["ex1_strength", "ex1_patterns", "ex1_values", "ex2_assumptions", "ex2_working", "ex2_resources", "ex2_constraints", "ex2_missing", "ex2_learned", "ex3_must_do", "ex3_should_stop", "ex3_can_defer", "ex3_system", "ex3_will_stop", "ex4_measurement", "ex4_adjustment"];
const FOCUS_IDS = ["focus_area", "focus_situation"];
const worksheetSteps: AssessmentItem[] = WORKSHEET_FIELDS.filter((f) => !FOCUS_IDS.includes(f.id)).map((f) => {
  const choices = CHOICES[f.id] ?? [];
  return {
    id: f.id,
    question: f.label,
    help: EXERCISE_NAME[f.exercise],
    options: choices.map(([key, label]) => ({ key, label, description: "" })),
    ...(MULTI_PICK.includes(f.id) ? { maxPicks: 2 as const } : {}),
    prompt: { starter: "In my own words", chips: [] },
  };
});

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

const focusSituation: AssessmentItem = {
  id: "focus_situation",
  question: "The situation I will work on",
  help: EXERCISE_NAME.focus,
  options: [
    { key: "decision", label: "A decision I keep putting off", description: "" },
    { key: "problem", label: "A problem that costs me", description: "" },
    { key: "goal", label: "A goal I want to reach", description: "" },
    { key: "people", label: "A relationship or team issue", description: "" },
  ],
  prompt: { starter: "In my own words", chips: [] },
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

export const MOMENTUM_ITEMS: AssessmentItem[] = [insightFit, focusArea, focusSituation, ...worksheetSteps];

// Six-step answers from the earlier version, carried over into the step they belong to.
export const CARRY_OVER_FROM_SIX_STEP: { to: string; from: string }[] = [
  { to: "ex2_real_problem", from: "m3" },
  { to: "ex4_measurement", from: "m4" },
  { to: "ex4_activation", from: "m5" },
  { to: "ex5_support", from: "m6" },
];

