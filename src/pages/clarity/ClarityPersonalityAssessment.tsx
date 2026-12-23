import { useSearchParams } from "react-router-dom";
import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { PERSONALITY_PARTS, PERSONALITY_STAGE_KEY } from "@/lib/clarity/personalityAssessment";
import { firstOpenPart, partByKey } from "@/lib/clarity/personalityParts";
import { useClarityState } from "@/lib/clarity/useClarityState";

// Step 3 (Personality) in three parts: Temperament, Clarity Style and Clarity Pattern.
// The part is read from ?part=. Without it, the first part not yet complete opens, so someone
// who finished the step before the new parts existed lands on Clarity Style.
export default function ClarityPersonalityAssessment() {
  const [params] = useSearchParams();
  const { status, state } = useClarityState();

  if (status === "loading") return null;
  const requested = partByKey(params.get("part"));
  const part = requested ?? (state ? firstOpenPart(state) : PERSONALITY_PARTS[0]);
  const index = PERSONALITY_PARTS.indexOf(part);
  const next = PERSONALITY_PARTS[index + 1];
  const isLast = index === PERSONALITY_PARTS.length - 1;

  return (
    <ClarityAssessment
      // Remount per part, so each one starts on its own intro card.
      key={part.key}
      stageKey={PERSONALITY_STAGE_KEY}
      items={part.items}
      intro={part.intro}
      title={part.title}
      kicker={`Personality · Part ${index + 1} of ${PERSONALITY_PARTS.length}`}
      progressLabel={part.title}
      durationLabel={part.duration}
      finishLabel={isLast ? "Finish personality" : `Continue to ${next.title}`}
      nextPart={next ? { key: next.key, title: next.title } : null}
      topLink={
        part.key === PERSONALITY_PARTS[0].key
          ? null
          : { to: `/clarity-lab/dashboard/personality/assessment?part=${PERSONALITY_PARTS[0].key}`, label: `Back to ${PERSONALITY_PARTS[0].title}` }
      }
    />
  );
}
