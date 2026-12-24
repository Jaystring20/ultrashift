// Clarity to Momentum as a short guided flow, the same shape as Self, Situation and Strategy.
//
// Storage: each item writes into the "momentum" stage, as the other guided stages do:
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure"
//   `${id}_note`    optional own words from the guided prompt
// The earlier written worksheet (ex1_strength, ex2_working, ...) stays in the database
// unchanged. It is shown read-only to the person and to the facilitator, never overwritten.
// m1 carries over the earlier "Does this sound like you?" answer, so nobody is asked twice.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const MOMENTUM_ITEMS: AssessmentItem[] = [
  {
    id: "m1",
    question: "Does this sound like you?",
    help: "Your combined insight from Self, Situation and Strategy is above. Pick the answer that fits best.",
    options: [
      { key: "yes", label: "Yes, this is me", description: "It matches how I see myself right now." },
      { key: "partly", label: "Partly", description: "Some of it fits, and some does not." },
      { key: "no", label: "Not really", description: "It does not match me yet." },
    ],
    prompt: {
      starter: "What is missing or not quite right is",
      chips: ["I am more than this", "the situation is different", "I want something else"],
    },
  },
  {
    id: "m2",
    question: "Which area needs momentum most right now?",
    help: "Choose one. You will use the same situation in the rest of these steps.",
    options: [
      { key: "career", label: "Career", description: "My work, role or next move." },
      { key: "business", label: "Business", description: "What I build or sell." },
      { key: "personal", label: "Personal", description: "My health, money, home or learning." },
    ],
    prompt: {
      starter: "The situation I will work on is",
      chips: ["my current role", "my business", "my money", "a decision I keep avoiding"],
    },
  },
  {
    id: "m3",
    question: "What is really holding you back?",
    help: "Name the one that would hurt most if it stayed the same.",
    options: [
      { key: "unclear", label: "Not sure what matters most", description: "Too many options, no clear priority." },
      { key: "time", label: "Not enough time or energy", description: "Good intentions, little room." },
      { key: "fear", label: "Fear or doubt", description: "I hold back before I start." },
      { key: "support", label: "Missing help or a resource", description: "I need someone or something I do not have." },
    ],
    prompt: {
      starter: "The real problem is",
      chips: ["I keep starting and stopping", "I have no plan", "I wait for the perfect moment"],
    },
  },
  {
    id: "m4",
    question: "How will you know you are moving?",
    help: "Choose the sign you would notice first.",
    options: [
      { key: "milestone", label: "A milestone I can see", description: "One clear result I can point to." },
      { key: "habit", label: "A habit I keep each week", description: "Something I repeat, even when it is hard." },
      { key: "result", label: "A result in money or time", description: "A number that changes." },
      { key: "feedback", label: "Feedback from someone I trust", description: "Someone tells me it is working." },
    ],
    prompt: {
      starter: "I will know I am moving when",
      chips: ["I finish one thing", "I repeat it every week", "someone notices", "the numbers change"],
    },
  },
  {
    id: "m5",
    question: "When will you take your first move?",
    help: "Pick a timing that feels real. Put the exact day in your note.",
    options: [
      { key: "two_days", label: "Within 48 hours", description: "A very small first step." },
      { key: "week", label: "Within 7 days", description: "One clear action I can finish." },
      { key: "month", label: "Within 30 days", description: "A step that needs some planning." },
      { key: "not_sure_date", label: "I am not sure yet", description: "I will set a date after reflecting." },
    ],
    prompt: {
      starter: "My first move is",
      chips: ["to call someone", "to write the plan", "to book the time", "to ask for help"],
    },
  },
  {
    id: "m6",
    question: "Who will review your momentum with you?",
    help: "Pick one reviewer. Put the review date in your note.",
    options: [
      { key: "partner", label: "A partner or friend", description: "Someone who knows me well." },
      { key: "mentor", label: "A mentor or coach", description: "Someone who has done this before." },
      { key: "facilitator", label: "My facilitator", description: "The lead facilitator for my session." },
      { key: "self", label: "Myself, on a fixed day", description: "A weekly self-review I will keep." },
    ],
    prompt: {
      starter: "I will review it with",
      chips: ["on Friday", "every two weeks", "by the end of the month", "on my calendar"],
    },
  },
];
