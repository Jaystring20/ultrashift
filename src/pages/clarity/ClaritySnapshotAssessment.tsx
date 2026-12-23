import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";

// Step 4 (Self Snapshot) as a guided assessment. Goes straight to the first question,
// with the instructions on each question screen.
export default function ClaritySnapshotAssessment() {
  return (
    <ClarityAssessment
      stageKey={SNAPSHOT_STAGE_KEY}
      items={SNAPSHOT_ITEMS}
      inlineGuide
      intro="Notice what fits you. Nothing here is a label or a flaw. Skip or Not sure is always available, and your answers save as you go."
    />
  );
}
