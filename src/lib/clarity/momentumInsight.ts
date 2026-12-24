// The combined reading shown above Clarity to Momentum, and the "Does this sound like you?" answer.
// The answer is now step m1 of the guided flow (momentumAssessment.ts). Earlier saves under
// momentum.insight_fit and momentum.insight_missing still count when m1 has no answer yet.
import { getMeaningReading, type MeaningReading } from "@/lib/clarity/meaningReading";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { STAGES } from "@/lib/clarity/stages";

export const INSIGHT_FIT_FIELD = "insight_fit";
export const INSIGHT_MISSING_FIELD = "insight_missing";

export type InsightFit = "yes" | "partly" | "no";

export const FIT_OPTIONS: { value: InsightFit; label: string }[] = [
  { value: "yes", label: "Yes, this is me" },
  { value: "partly", label: "Partly" },
  { value: "no", label: "Not really" },
];

export function fitLabel(fit: InsightFit | null): string {
  return FIT_OPTIONS.find((o) => o.value === fit)?.label ?? "Not answered yet";
}

function isFit(v: unknown): v is InsightFit {
  return v === "yes" || v === "partly" || v === "no";
}

export function readInsightFit(state: ClarityState): InsightFit | null {
  const m1 = latestValue(state, MOMENTUM_STAGE_KEY, "m1_answer");
  if (isFit(m1)) return m1;
  const legacy = latestValue(state, MOMENTUM_STAGE_KEY, INSIGHT_FIT_FIELD);
  return isFit(legacy) ? legacy : null;
}

export function readInsightMissing(state: ClarityState): string {
  const note = latestValue(state, MOMENTUM_STAGE_KEY, "m1_note");
  if (typeof note === "string" && note !== "") return note;
  const legacy = latestValue(state, MOMENTUM_STAGE_KEY, INSIGHT_MISSING_FIELD);
  return typeof legacy === "string" ? legacy : "";
}

// The combined reading from the template, or null until the earlier stages are complete.
export function combinedReading(state: ClarityState): MeaningReading | null {
  return getMeaningReading(state)?.combined ?? null;
}

// Links back to the stages, so the person can change an answer. Keys match the stage routes.
export const CHANGE_LINKS = STAGES.filter((s) =>
  ["frame", "personality", "snapshot", "situation", "strategy"].includes(s.key),
).map((s) => ({ to: `/clarity-lab/dashboard/${s.key}`, label: s.title }));

export const MAP_LINK = "/clarity-lab/dashboard/map";
