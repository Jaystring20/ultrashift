// Stage definitions for the Clarity Lab client dashboard.
// Source: "Clarity of Self" class deck (slides 1–5 in this first slice).
// Later modules (Values, Experience, Gifts, ...) are added here in order.

export type FieldKind = "text" | "textarea" | "checkbox";

export interface FieldDef {
  key: string;
  label: string;
  help?: string;
  kind: FieldKind;
  required: boolean;
}

export interface StageDef {
  key: string;
  title: string;
  kicker: string; // small label above the title, as in the deck
  slides: string; // e.g. "Slides 1–2"
  intro: string;
  fields: FieldDef[];
  closing: string; // the takeaway line from the slide
  minutes: number; // rough time to complete, shown to reassure people
  encouragement: string; // warm line shown above the form
}

export const STAGES: StageDef[] = [
  {
    key: "welcome",
    title: "Welcome: three kinds of clarity",
    kicker: "The Clarity Journey",
    slides: "Slides 1–2",
    intro:
      "Strategy begins with three kinds of clarity: Self (who am I?), Situation (what is true now?) and Strategy (what should I do?). This dashboard starts with Clarity of Self.",
    fields: [
      {
        key: "understood_foundation",
        label:
          "I understand that self-understanding is the foundation of my strategy, not the whole strategy.",
        kind: "checkbox",
        required: true,
      },
      {
        key: "clarity_focus",
        label: "What do I want clarity about right now?",
        help: "One or two sentences. You can change this later.",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "Self-understanding is the foundation—not the whole strategy.",
    minutes: 3,
    encouragement: "Welcome. There are no wrong answers here. Write as much or as little as feels true.",
  },
  {
    key: "frame",
    title: "Self-discovery: patterns, drivers and systems",
    kicker: "Self-discovery",
    slides: "Slide 3",
    intro:
      "When you understand yourself, you can build systems that help you navigate seasons of confusion. Self-discovery turns self-knowledge into better decisions.",
    fields: [
      {
        key: "pattern",
        label: "A pattern you keep noticing",
        help: "A situation, reaction or habit that keeps coming back.",
        kind: "textarea",
        required: true,
      },
      {
        key: "driver",
        label: "What usually pushes your choices?",
        help: "The feelings or needs behind your decisions.",
        kind: "textarea",
        required: true,
      },
      {
        key: "system",
        label: "What would help during a hard week?",
        help: "One small support or routine you could lean on.",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "Self-discovery turns self-knowledge into better decisions.",
    minutes: 8,
    encouragement: "Think of a recent week, not your whole life. Small, honest answers work best.",
  },
  {
    key: "personality",
    title: "Personality: the patterns that make you you",
    kicker: "One lens of self-discovery",
    slides: "Slides 4–5",
    intro:
      "Personality is shaped through interacting influences, not a single cause. Notice what is natural, and what may be an adaptation, protection or learned response.",
    fields: [
      {
        key: "temperament",
        label: "Biology & temperament: which tendencies feel natural to me?",
        kind: "textarea",
        required: true,
      },
      {
        key: "experience",
        label: "Experience: what have I lived, witnessed and learned that still shapes me?",
        kind: "textarea",
        required: true,
      },
      {
        key: "self_concept",
        label: "Self-esteem & self-concept: what beliefs do I carry about myself?",
        kind: "textarea",
        required: true,
      },
      {
        key: "adaptation_check",
        label: "Which of these might be an adaptation or protection rather than who I am?",
        kind: "textarea",
        required: false,
      },
      {
        key: "model_used",
        label: "If I used a personality model (e.g. DISC, Big Five), which one and what did it show?",
        help: "Optional. Treat any model as a mirror, not a cage.",
        kind: "textarea",
        required: false,
      },
    ],
    closing:
      "The purpose is insight and growth—not labels, excuses or limitations.",
    minutes: 10,
    encouragement: "Nothing here is a label. You are noticing, not grading yourself.",
  },
  {
    key: "snapshot",
    title: "Self Snapshot",
    kicker: "Worksheet · Clarity of Self",
    slides: "Worksheet 1 of 3",
    intro:
      "Put your answers in one place. This snapshot is the base for the other two worksheets, so you only enter your values once.",
    fields: [
      {
        key: "personality",
        label: "Personality: how do you usually go about things?",
        help: "Describe your natural style in your own words. Any model you know is optional.",
        kind: "textarea",
        required: true,
      },
      {
        key: "values",
        label: "Values: list five things that matter most to you, in order.",
        help: "Rank them 1 to 5. Then name one you would refuse to give up.",
        kind: "textarea",
        required: true,
      },
      {
        key: "experience",
        label: "Experience: what have you lived through that still shapes how you decide?",
        kind: "textarea",
        required: true,
      },
      {
        key: "gifts",
        label: "Gifts: what do people come to you for, and what do you do without effort?",
        kind: "textarea",
        required: true,
      },
      {
        key: "limits",
        label: "Limits: where do you get stuck, tired or cut corners?",
        kind: "textarea",
        required: true,
      },
      {
        key: "advantages",
        label: "Advantages: what do you have going for you right now?",
        help: "Skills, relationships, money, time, health, or anything else that helps.",
        kind: "textarea",
        required: true,
      },
      {
        key: "opportunities",
        label: "Opportunities: what openings could you act on in the next year?",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "A clear snapshot makes the next two worksheets quicker and more honest.",
    minutes: 15,
    encouragement: "Write as much as feels true. You can come back and change any answer.",
  },
  {
    key: "situation",
    title: "Locate yourself",
    kicker: "Worksheet · Clarity of Situation",
    slides: "Worksheet 2 of 3",
    intro:
      "Look at the situation you are in now. Separate what you believe is causing it from what the evidence shows.",
    fields: [
      {
        key: "position_rating",
        label: "Position: how clear is your current situation, from 1 (very unclear) to 5 (very clear)?",
        help: "Give a number, then one sentence on why.",
        kind: "text",
        required: true,
      },
      {
        key: "perceived_cause",
        label: "Perceived cause: what do you think is causing the problem?",
        kind: "textarea",
        required: true,
      },
      {
        key: "true_cause",
        label: "True cause: what does the evidence actually show?",
        help: "Look for facts you can check, not feelings.",
        kind: "textarea",
        required: true,
      },
      {
        key: "four_lenses",
        label: "Four lenses: You, Time, Resources and Other actors. What does each one say about this situation?",
        help: "One or two sentences for each lens.",
        kind: "textarea",
        required: true,
      },
      {
        key: "values_to_preserve",
        label: "Values to preserve: which of your values must this decision protect?",
        help: "Start from the values you ranked in your Self Snapshot.",
        kind: "textarea",
        required: true,
      },
      {
        key: "root_causes",
        label: "Root causes: what sits underneath the true cause?",
        kind: "textarea",
        required: true,
      },
      {
        key: "solutions",
        label: "Solutions: list the options you could realistically take.",
        kind: "textarea",
        required: true,
      },
      {
        key: "constraints",
        label: "Constraints: what limits your choices right now?",
        help: "Money, time, people, rules, health, or commitments.",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "Name the true cause before you choose a solution.",
    minutes: 20,
    encouragement: "You are looking at facts, not grading yourself. Honest and rough is fine.",
  },
  {
    key: "strategy",
    title: "Personal Strategy Map",
    kicker: "Worksheet · Clarity of Strategy",
    slides: "Worksheet 3 of 3",
    intro:
      "Turn your chosen direction into steps: where you want to be, where you are, what is missing, and what you do next.",
    fields: [
      {
        key: "bigger_picture",
        label: "Bigger picture: where do you want to be in a year?",
        kind: "textarea",
        required: true,
      },
      {
        key: "current_position",
        label: "Current position: where are you today, in one honest paragraph?",
        kind: "textarea",
        required: true,
      },
      {
        key: "gap",
        label: "Gap: what resources and time do you lack, and what obstacles stand in the way?",
        kind: "textarea",
        required: true,
      },
      {
        key: "first_milestones",
        label: "First milestones: for each one, write the date, the owner and what done looks like.",
        kind: "textarea",
        required: true,
      },
      {
        key: "accountability",
        label: "Accountability: who will review your progress, and when?",
        help: "Name the reviewer and the review date.",
        kind: "textarea",
        required: true,
      },
      {
        key: "next_action",
        label: "Next action: what is the one step you will take in the next seven days?",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "A map you can act on this week beats a plan for next year.",
    minutes: 20,
    encouragement: "Small, dated steps are better than big promises. Pick the first one now.",
  },
  {
    key: "momentum",
    title: "Clarity to Momentum",
    kicker: "Final stage",
    slides: "Clarity Journey Map",
    intro: "Turn clarity into a next action, a 90-day plan and a review date.",
    fields: [],
    closing: "Clarity is the foundation. Momentum is the outcome.",
    minutes: 60,
    encouragement: "Pick one focus area and one situation, then follow the five exercises in order.",
  },
];

// The three lenses on the journey. Each lens groups the stages that belong to it.
export const LENSES: { key: string; label: string; stageKeys: string[] }[] = [
  { key: "self", label: "Self", stageKeys: ["welcome", "frame", "personality", "snapshot"] },
  { key: "situation", label: "Situation", stageKeys: ["situation"] },
  { key: "strategy", label: "Strategy", stageKeys: ["strategy"] },
];

export function findStage(key: string | undefined): StageDef | undefined {
  return STAGES.find((s) => s.key === key);
}

export function stageIndex(key: string): number {
  return STAGES.findIndex((s) => s.key === key);
}
