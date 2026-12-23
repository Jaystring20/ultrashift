// Clarity to Momentum: the five exercises from the Momentum worksheet, as text fields.
//
// Storage: the same entries table as the other stages, under the "momentum" stage key.
// Field keys are `${exercise}_${field}`. Every field is optional, so "not sure" or an
// empty answer never blocks the stage. No database change is needed.

export const MOMENTUM_STAGE_KEY = "momentum";

export interface MomentumField {
  key: string;
  label: string;
  help?: string;
  multiline?: boolean;
}

export interface MomentumExercise {
  id: string;
  title: string;
  intro: string;
  fields: MomentumField[];
}

export const MOMENTUM_EXERCISES: MomentumExercise[] = [
  {
    id: "focus",
    title: "Choose your focus",
    intro:
      "Pick one real situation and one focus area. Use the same situation in every exercise that follows.",
    fields: [
      { key: "area", label: "Focus area (Career, Business or Personal)" },
      { key: "situation", label: "The situation I will work on", multiline: true },
    ],
  },
  {
    id: "ex1",
    title: "Exercise 1: Personal clarity profile",
    intro:
      "Before solving the problem, understand the person solving it. Look inward at what is relevant to the situation you chose.",
    fields: [
      { key: "strength", label: "Strength: what abilities or advantages can I use?", multiline: true },
      { key: "patterns", label: "Patterns: what habits, fears or responses keep showing up?", multiline: true },
      { key: "values", label: "Values: what matters most to me in this situation?", multiline: true },
      { key: "experience", label: "Experience: what past experience shapes my current response?", multiline: true },
      { key: "output", label: "Output: what do I bring, and what do I need to address?", multiline: true },
    ],
  },
  {
    id: "ex2",
    title: "Exercise 2: Current reality audit",
    intro: "Move from a vague problem to an accurate picture. Use facts, not assumptions.",
    fields: [
      { key: "working", label: "What is working and not working?", multiline: true },
      { key: "assumptions", label: "What am I assuming?", multiline: true },
      { key: "real_problem", label: "What is the real problem?", multiline: true },
      { key: "resources", label: "What resources and relationships can help?", multiline: true },
      { key: "constraints", label: "What constraints must I account for?", multiline: true },
      { key: "missing", label: "What information am I missing?", multiline: true },
      { key: "gap", label: "The most important gap to close", multiline: true },
      { key: "learned", label: "What do I now understand that I did not before?", multiline: true },
    ],
  },
  {
    id: "ex3",
    title: "Exercise 3: Priority and strategy canvas",
    intro: "Translate what you now understand into a path you actually follow.",
    fields: [
      { key: "outcome", label: "Outcome: what do I want?", multiline: true },
      { key: "gap", label: "Gap: what must change?", multiline: true },
      { key: "must_do", label: "Priorities: I must do", multiline: true },
      { key: "should_stop", label: "I should stop or reduce", multiline: true },
      { key: "can_defer", label: "I can defer", multiline: true },
      { key: "milestones", label: "Milestones: three to five stages, each with a target date", multiline: true },
      { key: "system", label: "System: what will I repeat, and how will I track it?", multiline: true },
      { key: "will_stop", label: "What will I stop?", multiline: true },
    ],
  },
  {
    id: "ex4",
    title: "Exercise 4: Momentum activation plan",
    intro: "Build a 90-day plan, then identify the first move you can make now.",
    fields: [
      { key: "direction", label: "Direction: the outcome I am moving towards", multiline: true },
      { key: "activation", label: "Activation: my first meaningful action", multiline: true },
      { key: "consistency", label: "Consistency: the action I will repeat weekly", multiline: true },
      { key: "measurement", label: "Measurement: how I will recognise progress", multiline: true },
      { key: "adjustment", label: "Adjustment: how I will learn and adapt", multiline: true },
      { key: "next_48h", label: "The next 48 hours", multiline: true },
      { key: "next_7d", label: "The next 7 days", multiline: true },
      { key: "next_90d", label: "The next 90 days", multiline: true },
      { key: "accountability", label: "Who will hold me accountable, and when will we review?", multiline: true },
    ],
  },
  {
    id: "ex5",
    title: "Exercise 5: Clarity-to-momentum commitment",
    intro: "Bring the four exercises together into one next-move statement.",
    fields: [
      { key: "situation", label: "My situation", multiline: true },
      { key: "about_me", label: "What I now understand about myself", multiline: true },
      { key: "about_situation", label: "What I now understand about my situation", multiline: true },
      { key: "priority", label: "My strategic priority", multiline: true },
      { key: "next_move", label: "My next move within 48 hours", multiline: true },
      { key: "seven_day", label: "My seven-day commitment", multiline: true },
      { key: "support", label: "My accountability partner or support", multiline: true },
      { key: "review_date", label: "My review date" },
    ],
  },
];

export function momentumFieldKey(exerciseId: string, fieldKey: string): string {
  return `${exerciseId}_${fieldKey}`;
}
