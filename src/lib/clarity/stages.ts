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
        label: "Know your patterns: which pattern do I want to watch this season?",
        help: "Describe a recurring situation, reaction or habit you have noticed.",
        kind: "textarea",
        required: true,
      },
      {
        key: "driver",
        label: "Understand your drivers: what usually pushes my choices?",
        kind: "textarea",
        required: true,
      },
      {
        key: "system",
        label: "Design your systems: what would help me during a hard week?",
        kind: "textarea",
        required: true,
      },
    ],
    closing: "Self-discovery turns self-knowledge into better decisions.",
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
  },
];

export function findStage(key: string | undefined): StageDef | undefined {
  return STAGES.find((s) => s.key === key);
}

export function stageIndex(key: string): number {
  return STAGES.findIndex((s) => s.key === key);
}
