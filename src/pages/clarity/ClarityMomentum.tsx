import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { MomentumReadingPanel } from "@/components/clarity/MomentumInsightCheck";
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_EXERCISES, MOMENTUM_STAGE_KEY, momentumFieldKey } from "@/lib/clarity/momentumWorksheet";
import { readInsightFit, readInsightMissing } from "@/lib/clarity/momentumInsight";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import type { Answers } from "@/lib/clarity/assessment";

// Earlier written answers from the old Momentum worksheet. Kept, read-only, so nothing is lost.
function EarlierAnswers({ state }: { state: ClarityState }) {
  const rows = MOMENTUM_EXERCISES.flatMap((ex) =>
    ex.fields.flatMap((f) => {
      const v = latestValue(state, MOMENTUM_STAGE_KEY, momentumFieldKey(ex.id, f.key));
      return typeof v === "string" && v.trim() !== "" ? [{ id: `${ex.id}-${f.key}`, label: f.label, value: v }] : [];
    }),
  );
  if (rows.length === 0) return null;
  return (
    <details className="rounded-lg border bg-card p-4 text-sm">
      <summary className="cursor-pointer font-medium">Your earlier written answers</summary>
      <ul className="mt-3 space-y-3">
        {rows.map((r) => (
          <li key={r.id}>
            <p className="text-muted-foreground">{r.label}</p>
            <p className="whitespace-pre-line">{r.value}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}

function AboveSteps({ state }: { state: ClarityState }) {
  return (
    <div className="space-y-3">
      <MomentumReadingPanel state={state} />
      <EarlierAnswers state={state} />
    </div>
  );
}

// Carries over the earlier "Does this sound like you?" answer into step m1, where nothing is saved yet.
function seedFromInsight(state: ClarityState): Answers {
  const fit = readInsightFit(state);
  const note = readInsightMissing(state);
  if (fit === null && note === "") return {};
  return { m1: { answer: fit ?? undefined, note } };
}

// Clarity to Momentum: the final stage, as six short guided steps like the ones before it.
export default function ClarityMomentum() {
  return (
    <ClarityAssessment
      kicker="Final stage · Clarity Journey Map"
      title="Clarity to Momentum"
      stageKey={MOMENTUM_STAGE_KEY}
      items={MOMENTUM_ITEMS}
      inlineGuide
      intro="Clarity is the foundation. Momentum is the outcome. Six short questions turn what you now understand into one next move. Skip or Not sure is always available, and your answers save as you go."
      progressLabel="Momentum"
      finishLabel="Finish Clarity to Momentum"
      durationLabel="About 5 minutes"
      renderAbove={(state) => <AboveSteps state={state} />}
      seedAnswers={seedFromInsight}
    />
  );
}
