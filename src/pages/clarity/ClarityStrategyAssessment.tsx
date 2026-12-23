import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";

// Step 6 (Personal Strategy Map) as a guided assessment. Goes straight to the first question,
// with the instructions on each question screen.
export default function ClarityStrategyAssessment() {
  return (
    <ClarityAssessment
      stageKey={STRATEGY_STAGE_KEY}
      items={STRATEGY_ITEMS}
      inlineGuide
      intro="Turn your chosen direction into steps you can act on. Skip or Not sure is always available, and your answers save as you go."
    />
  );
}
