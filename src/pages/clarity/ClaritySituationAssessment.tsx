import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";

// Step 5 (Locate yourself) as a guided assessment. Goes straight to the first question,
// with the instructions on each question screen.
export default function ClaritySituationAssessment() {
  return (
    <ClarityAssessment
      stageKey={SITUATION_STAGE_KEY}
      items={SITUATION_ITEMS}
      inlineGuide
      intro="Separate what you believe is causing the situation from what the evidence shows. Skip or Not sure is always available, and your answers save as you go."
    />
  );
}
