// The "Does this sound like you?" step at the start of Clarity to Momentum.
// Answers are stored as two more fields in the momentum stage (no database change):
//   momentum.insight_fit      "yes" | "partly" | "no"
//   momentum.insight_missing  free text, optional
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

export function readInsightFit(state: ClarityState): InsightFit | null {
  const v = latestValue(state, MOMENTUM_STAGE_KEY, INSIGHT_FIT_FIELD);
  return v === "yes" || v === "partly" || v === "no" ? v : null;
}

export function readInsightMissing(state: ClarityState): string {
  const v = latestValue(state, MOMENTUM_STAGE_KEY, INSIGHT_MISSING_FIELD);
  return typeof v === "string" ? v : "";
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
