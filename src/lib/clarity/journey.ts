// The dashboard's four journey groups: Self, Situation, Strategy and Momentum.
// Momentum opens only when Strategy is complete and the four lenses before it
// (Self's discovery, personality and snapshot, plus Situation) are complete, so
// the combined reading has everything it needs.

import type { ClarityState } from "@/lib/clarity/store";
import { STAGES } from "@/lib/clarity/stages";
import { isMeaningReadingAvailable } from "@/lib/clarity/meaningReading";

export interface JourneyGroup {
  key: string;
  label: string;
  summary: string;
  stageKeys: string[];
}

export const JOURNEY_GROUPS: JourneyGroup[] = [
  {
    key: "self",
    label: "Self",
    summary: "Who you are: your patterns, drivers, personality and values.",
    stageKeys: ["welcome", "frame", "personality", "snapshot"],
  },
  {
    key: "situation",
    label: "Situation",
    summary: "What is true now: where you stand and what is really causing it.",
    stageKeys: ["situation"],
  },
  {
    key: "strategy",
    label: "Strategy",
    summary: "What to do: your bigger picture, gap, milestones and next action.",
    stageKeys: ["strategy"],
  },
  {
    key: "momentum",
    label: "Momentum",
    summary: "Turn clarity into a next action, a 90-day plan and a review date.",
    stageKeys: ["momentum"],
  },
];

// Momentum opens when Strategy is complete and the combined meaning reading is available.
// The reading is built from saved answers, so no facilitator approval is needed.
export function isMomentumUnlocked(state: ClarityState): boolean {
  return Boolean(state.completed.strategy) && isMeaningReadingAvailable(state);
}

export function stageTitle(key: string): string {
  return STAGES.find((s) => s.key === key)?.title ?? key;
}

export type GroupStatus = "complete" | "in-progress" | "not-started" | "locked";

export interface GroupProgress {
  group: JourneyGroup;
  status: GroupStatus;
  done: number;
  total: number;
  nextStageKey: string | null;
}

// Unlock rule per stage: the first stage of the journey is open, each later stage
// opens when the one before it is complete, and Momentum also needs the prerequisites.
export function stageOpen(state: ClarityState, stageKey: string): boolean {
  const order = JOURNEY_GROUPS.flatMap((g) => g.stageKeys);
  const i = order.indexOf(stageKey);
  if (i < 0) return false;
  if (stageKey === "momentum" && !isMomentumUnlocked(state)) return false;
  if (i === 0) return true;
  return Boolean(state.completed[order[i - 1]]);
}

export function groupProgress(state: ClarityState): GroupProgress[] {
  return JOURNEY_GROUPS.map((group) => {
    const total = group.stageKeys.length;
    const done = group.stageKeys.filter((k) => state.completed[k]).length;
    const nextStageKey = group.stageKeys.find((k) => !state.completed[k] && stageOpen(state, k)) ?? null;
    const firstOpen = stageOpen(state, group.stageKeys[0]);
    let status: GroupStatus;
    if (done === total) status = "complete";
    else if (!firstOpen) status = "locked";
    else status = done > 0 ? "in-progress" : "not-started";
    return { group, status, done, total, nextStageKey };
  });
}
