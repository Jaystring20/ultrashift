import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { MomentumReadingPanel } from "@/components/clarity/MomentumInsightCheck";
import { CARRY_OVER_FROM_SIX_STEP, MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { readInsightFit, readInsightMissing } from "@/lib/clarity/momentumInsight";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { WRITTEN, type Answers } from "@/lib/clarity/assessment";

const FOCUS_OPTIONS = ["career", "business", "personal"];

// Earlier answers come back into their steps, so nobody retypes them. Nothing is written until
// the person saves a step, and the earlier keys stay in the database unchanged.
function seedEarlier(state: ClarityState): Answers {
  const out: Answers = {};
  const text = (key: string): string => {
    const v = latestValue(state, MOMENTUM_STAGE_KEY, key);
    return typeof v === "string" ? v.trim() : "";
  };

  // Worksheet answers come back into the step with the same key. The earlier words are kept,
  // and the step counts as answered as "in own words" until a choice is picked.
  for (const item of MOMENTUM_ITEMS) {
    const note = text(item.id);
    if (!note || item.id === "focus_area" || item.id === "m1") continue;
    out[item.id] = { answer: WRITTEN, note };
  }
  const focusSit = text("focus_situation");
  if (focusSit) out.focus_situation = { answer: WRITTEN, note: focusSit };

  // Focus area was typed before; match it to a choice when it names one.
  const focusText = text("focus_area").toLowerCase();
  const picked = FOCUS_OPTIONS.find((k) => focusText.includes(k));
  const sixStepFocus = latestValue(state, MOMENTUM_STAGE_KEY, "m2_answer");
  if (picked) out.focus_area = { answer: picked, note: "" };
  else if (typeof sixStepFocus === "string" && FOCUS_OPTIONS.includes(sixStepFocus)) {
    out.focus_area = { answer: sixStepFocus, note: "" };
  }

  // Answers from the six-step version go to the step they belong to. An answer already here wins.
  for (const { to, from } of CARRY_OVER_FROM_SIX_STEP) {
    const note = text(`${from}_note`) || text(from);
    if (note && !out[to]?.note) out[to] = { answer: WRITTEN, note };
  }

  // The first question, with its earlier answer.
  const fit = readInsightFit(state);
  const missing = readInsightMissing(state);
  if (fit !== null || missing !== "") out.m1 = { answer: fit ?? undefined, note: missing };

  return out;
}

// Clarity to Momentum: the final stage, one small question at a time. Every question from the
// five exercises is asked, and each one can be skipped.
export default function ClarityMomentum() {
  return (
    <ClarityAssessment
      kicker="Final stage · Clarity Journey Map"
      title="Clarity to Momentum"
      stageKey={MOMENTUM_STAGE_KEY}
      items={MOMENTUM_ITEMS}
      inlineGuide
      intro="Clarity is the foundation. Momentum is the outcome. One small question at a time, from the five exercises. Your earlier answers are already here, and you can skip any question."
      progressLabel="Momentum"
      finishLabel="Finish Clarity to Momentum"
      durationLabel="About 45 minutes"
      renderAbove={(state) => <MomentumReadingPanel state={state} />}
      seedAnswers={seedEarlier}
    />
  );
}
