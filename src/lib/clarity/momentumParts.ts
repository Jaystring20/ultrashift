// Clarity to Momentum in five parts, with its own progress. A step counts as answered when it
// has a pick, written words, or an earlier answer the person has kept. Skip or Not sure also count.
import { answerField, noteField, type AssessmentItem } from "@/lib/clarity/assessment";
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { latestValue, type ClarityState } from "@/lib/clarity/store";

export interface MomentumPart {
  key: string;
  title: string;
  intro: string;
  duration: string;
  itemIds: string[];
}

export const MOMENTUM_PARTS: MomentumPart[] = [
  {
    key: "ex1",
    title: "Focus and personal clarity",
    intro: "Choose the one situation you will work on, then look inward at what matters to it. Some answers are filled in from Self, Situation and Strategy. Keep them, or change them.",
    duration: "About 12 minutes",
    itemIds: ["m1", "focus_area", "focus_situation", "ex1_strength", "ex1_patterns", "ex1_values", "ex1_experience", "ex1_output"],
  },
  {
    key: "ex2",
    title: "Current reality audit",
    intro: "Move from a vague problem to an accurate picture. Use facts, not assumptions. Some answers are already filled in. Keep them, or change them.",
    duration: "About 10 minutes",
    itemIds: ["ex2_working", "ex2_assumptions", "ex2_real_problem", "ex2_resources", "ex2_constraints", "ex2_missing", "ex2_gap", "ex2_learned"],
  },
  {
    key: "ex3",
    title: "Priority and strategy canvas",
    intro: "Turn what you understand into a path you will follow. Some answers are already filled in. Keep them, or change them.",
    duration: "About 10 minutes",
    itemIds: ["ex3_outcome", "ex3_gap", "ex3_must_do", "ex3_should_stop", "ex3_can_defer", "ex3_milestones", "ex3_system", "ex3_will_stop"],
  },
  {
    key: "ex4",
    title: "Momentum activation plan",
    intro: "Build a 90-day plan, then pick the first move you can make now.",
    duration: "About 10 minutes",
    itemIds: ["ex4_direction", "ex4_activation", "ex4_consistency", "ex4_measurement", "ex4_adjustment", "ex4_next_48h", "ex4_next_7d", "ex4_next_90d", "ex4_accountability"],
  },
  {
    key: "ex5",
    title: "Clarity-to-momentum commitment",
    intro: "Bring the four parts together into one next-move statement.",
    duration: "About 5 minutes",
    itemIds: ["ex5_situation", "ex5_about_me", "ex5_about_situation", "ex5_priority", "ex5_next_move", "ex5_seven_day", "ex5_support", "ex5_review_date"],
  },
];

export function partItems(part: MomentumPart): AssessmentItem[] {
  return part.itemIds.map((id) => MOMENTUM_ITEMS.find((i) => i.id === id)).filter((i): i is AssessmentItem => i !== undefined);
}

function answered(state: ClarityState, id: string): boolean {
  const pick = latestValue(state, MOMENTUM_STAGE_KEY, answerField(id));
  const words = latestValue(state, MOMENTUM_STAGE_KEY, noteField(id));
  const earlier = latestValue(state, MOMENTUM_STAGE_KEY, id);
  return (typeof pick === "string" && pick !== "") || (typeof words === "string" && words.trim() !== "") || (typeof earlier === "string" && earlier.trim() !== "");
}

export function partProgress(state: ClarityState, part: MomentumPart): { done: number; total: number; complete: boolean } {
  const done = part.itemIds.filter((id) => answered(state, id)).length;
  return { done, total: part.itemIds.length, complete: done === part.itemIds.length };
}

// The part to open: the first one not complete, else the last.
export function firstOpenMomentumPart(state: ClarityState): MomentumPart {
  return MOMENTUM_PARTS.find((p) => !partProgress(state, p).complete) ?? MOMENTUM_PARTS[MOMENTUM_PARTS.length - 1];
}

export function momentumPartByKey(key: string | null): MomentumPart | undefined {
  return MOMENTUM_PARTS.find((p) => p.key === key);
}
