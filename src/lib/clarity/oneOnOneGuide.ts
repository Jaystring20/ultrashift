// The lead coach's guide for the one-on-one. Groups the participant's answers by lens, in the
// order the journey runs: Self, Situation, Strategy, Momentum. Each lens has a few questions
// for the coach to ask. No database change: it reads the saved answers only.
import { itemRow, type FacilitatorRow } from "@/lib/clarity/facilitatorView";
import type { ClarityState } from "@/lib/clarity/store";

export interface GuideSection {
  lens: string;
  title: string;
  prompts: string[]; // questions for the coach to ask in the session
  rows: FacilitatorRow[];
}

// Each entry: the stage it reads from, and the guided item ids to show, in order.
const LENSES: {
  lens: string;
  title: string;
  prompts: string[];
  items: { stageKey: string; id: string }[];
}[] = [
  {
    lens: "self",
    title: "Self",
    prompts: [
      "Which pattern from this list do you see most often in your real week?",
      "What usually pushes your choices, and is that still true?",
    ],
    items: [
      { stageKey: "frame", id: "q1" },
      { stageKey: "frame", id: "q2" },
      { stageKey: "personality", id: "t1" },
    ],
  },
  {
    lens: "situation",
    title: "Situation",
    prompts: [
      "Which part of your situation is a fact, and which part is an assumption?",
      "What information would change your reading the most?",
    ],
    items: [{ stageKey: "situation", id: "l2" }],
  },
  {
    lens: "strategy",
    title: "Strategy",
    prompts: [
      "What does the year you described look like in practice?",
      "Who will review this with you, and on which date?",
    ],
    items: [
      { stageKey: "strategy", id: "g3" },
      { stageKey: "strategy", id: "g5" },
      { stageKey: "strategy", id: "g6" },
    ],
  },
  {
    lens: "momentum",
    title: "Momentum",
    prompts: [
      "Does the combined insight still sound like them? What is missing?",
      "What is the first move, and what will they measure to know it is working?",
      "Who holds them to it, and when is the next review?",
    ],
    items: [
      { stageKey: "momentum", id: "m1" },
      { stageKey: "momentum", id: "focus_area" },
      { stageKey: "momentum", id: "ex2_real_problem" },
      { stageKey: "momentum", id: "ex3_outcome" },
      { stageKey: "momentum", id: "ex4_activation" },
      { stageKey: "momentum", id: "ex4_accountability" },
      { stageKey: "momentum", id: "ex5_next_move" },
      { stageKey: "momentum", id: "ex5_review_date" },
    ],
  },
];

// The guide, lens by lens. Steps not asked yet, or skipped, show as they are, so the coach knows.
export function oneOnOneGuide(state: ClarityState): GuideSection[] {
  return LENSES.map((l) => ({
    lens: l.lens,
    title: l.title,
    prompts: l.prompts,
    rows: l.items.flatMap((i) => {
      const row = itemRow(state, i.stageKey, i.id);
      return row ? [row] : [];
    }),
  }));
}
