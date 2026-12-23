import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import {
  PERSONALITY_ITEMS,
  PERSONALITY_STAGE_KEY,
} from "@/lib/clarity/personalityAssessment";

// Step 3 (Personality) as a guided assessment. Same flow as the Frame assessment.
export default function ClarityPersonalityAssessment() {
  return (
    <ClarityAssessment
      stageKey={PERSONALITY_STAGE_KEY}
      items={PERSONALITY_ITEMS}
      intro="Nature and nurture are asked separately, and no answer is a flaw. This is a reflection tool to help you notice your own patterns. It is not a clinical or diagnostic test. Skip or Not sure is always available."
    />
  );
}
