import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import ClarityAssessment from "@/pages/clarity/ClarityAssessment";
import { MomentumReadingPanel } from "@/components/clarity/MomentumInsightCheck";
import { ASSESSMENT_ITEMS, WRITTEN, type AssessmentItem, type Answers } from "@/lib/clarity/assessment";
import { SITUATION_ITEMS, SITUATION_STAGE_KEY } from "@/lib/clarity/situationAssessment";
import { STRATEGY_ITEMS, STRATEGY_STAGE_KEY } from "@/lib/clarity/strategyAssessment";
import { CARRY_OVER_FROM_SIX_STEP, MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import { MOMENTUM_PARTS, firstOpenMomentumPart, momentumPartByKey, partItems, partProgress } from "@/lib/clarity/momentumParts";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import { readInsightFit, readInsightMissing } from "@/lib/clarity/momentumInsight";
import { downloadMomentumOutcomePdf } from "@/lib/clarity/momentumPdf";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { useClarityState } from "@/lib/clarity/useClarityState";
import { Button } from "@/components/ui/button";

const FOCUS_OPTIONS = ["career", "business", "personal"];
const SKIPPED_KEYS = ["skipped", "not_sure"];

// Earlier answers from Self, Situation and Strategy that match a Momentum question. The person
// sees them filled in and confirms or changes them. Where the earlier pick is also one of the
// options here, it is pre-selected; otherwise the earlier words are kept as the note.
const FROM_EARLIER: { to: string; stage: string; from: string; items: AssessmentItem[] }[] = [
  { to: "ex1_patterns", stage: "frame", from: "q1", items: ASSESSMENT_ITEMS },
  { to: "ex1_values", stage: SITUATION_STAGE_KEY, from: "l5", items: SITUATION_ITEMS },
  { to: "ex2_real_problem", stage: SITUATION_STAGE_KEY, from: "l2", items: SITUATION_ITEMS },
  { to: "ex2_constraints", stage: SITUATION_STAGE_KEY, from: "l8", items: SITUATION_ITEMS },
  { to: "ex2_working", stage: STRATEGY_STAGE_KEY, from: "g2", items: STRATEGY_ITEMS },
  { to: "ex2_gap", stage: STRATEGY_STAGE_KEY, from: "g3", items: STRATEGY_ITEMS },
  { to: "ex3_outcome", stage: STRATEGY_STAGE_KEY, from: "g1", items: STRATEGY_ITEMS },
  { to: "ex3_milestones", stage: STRATEGY_STAGE_KEY, from: "g4", items: STRATEGY_ITEMS },
  { to: "ex4_accountability", stage: STRATEGY_STAGE_KEY, from: "g5", items: STRATEGY_ITEMS },
  { to: "ex4_next_7d", stage: STRATEGY_STAGE_KEY, from: "g6", items: STRATEGY_ITEMS },
  { to: "ex5_support", stage: STRATEGY_STAGE_KEY, from: "g5", items: STRATEGY_ITEMS },
];

function text(state: ClarityState, key: string): string {
  const v = latestValue(state, MOMENTUM_STAGE_KEY, key);
  return typeof v === "string" ? v.trim() : "";
}

// Earlier answers come back into their steps, so nobody retypes them. Nothing is written until
// the person saves a step, and the earlier keys stay in the database unchanged.
function seedEarlier(state: ClarityState): Answers {
  const out: Answers = {};

  // Worksheet and six-step answers come back into the step with the same key or mapping.
  for (const item of MOMENTUM_ITEMS) {
    const note = text(state, item.id);
    if (!note || item.id === "focus_area" || item.id === "m1") continue;
    out[item.id] = { answer: WRITTEN, note };
  }
  const focusSit = text(state, "focus_situation");
  if (focusSit) out.focus_situation = { answer: WRITTEN, note: focusSit };

  const focusText = text(state, "focus_area").toLowerCase();
  const picked = FOCUS_OPTIONS.find((k) => focusText.includes(k));
  const sixStepFocus = latestValue(state, MOMENTUM_STAGE_KEY, "m2_answer");
  if (picked) out.focus_area = { answer: picked, note: "" };
  else if (typeof sixStepFocus === "string" && FOCUS_OPTIONS.includes(sixStepFocus)) out.focus_area = { answer: sixStepFocus, note: "" };

  for (const { to, from } of CARRY_OVER_FROM_SIX_STEP) {
    const note = text(state, `${from}_note`) || text(state, from);
    if (note && !out[to]?.note) out[to] = { answer: WRITTEN, note };
  }

  // From the earlier stages, where nothing is saved here yet.
  for (const f of FROM_EARLIER) {
    if (out[f.to]?.note || out[f.to]?.answer) continue;
    const earlierKey = latestValue(state, f.stage, `${f.from}_answer`);
    if (typeof earlierKey !== "string" || SKIPPED_KEYS.includes(earlierKey)) continue;
    const source = f.items.find((i) => i.id === f.from);
    const label = source?.options.find((o) => o.key === earlierKey)?.label;
    if (!label) continue;
    const target = MOMENTUM_ITEMS.find((i) => i.id === f.to);
    const matches = target?.options.some((o) => o.key === earlierKey) ?? false;
    out[f.to] = matches ? { answer: earlierKey, note: "" } : { answer: WRITTEN, note: label };
  }

  // The first question, with its earlier answer.
  const fit = readInsightFit(state);
  const missing = readInsightMissing(state);
  if (fit !== null || missing !== "") out.m1 = { answer: fit ?? undefined, note: missing };

  return out;
}

// The five parts, each with its own progress, and a way back to where the person left off.
export function MomentumOverview({ state }: { state: ClarityState }) {
  const next = firstOpenMomentumPart(state);
  const allDone = MOMENTUM_PARTS.every((p) => partProgress(state, p).complete);
  return (
    <Layout>
      <section className="section-padding">
        <div className="container-narrow max-w-xl px-5 space-y-6">
          <header>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Final stage · Clarity Journey Map</p>
            <h1 className="mt-2 text-3xl font-semibold">Clarity to Momentum</h1>
            <p className="mt-3 text-muted-foreground">
              Five parts, one per exercise. Each part saves as you go, so you can stop and come back.
            </p>
          </header>
          <MomentumReadingPanel state={state} />
          {MOMENTUM_PARTS.some((p) => partProgress(state, p).done > 0) && (
            <Button variant="outline" className="w-full min-h-[48px]" onClick={() => void downloadMomentumOutcomePdf(state)}>
              Download my plan (PDF)
            </Button>
          )}
          <ol className="space-y-3">
            {MOMENTUM_PARTS.map((part, i) => {
              const p = partProgress(state, part);
              return (
                <li key={part.key}>
                  <Link
                    to={`/clarity-lab/dashboard/momentum?part=${part.key}`}
                    className="flex min-h-[56px] items-center justify-between gap-4 rounded-lg border bg-card p-4"
                  >
                    <span>
                      <span className="block text-sm text-muted-foreground">Part {i + 1} of {MOMENTUM_PARTS.length}</span>
                      <span className="block font-medium">{part.title}</span>
                    </span>
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      {p.complete ? "Done" : `${p.done} of ${p.total}`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Button asChild className="w-full min-h-[48px]">
            <Link to={`/clarity-lab/dashboard/momentum?part=${next.key}`}>
              {allDone ? "Review your parts" : "Continue where you left off"}
            </Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
}

// Clarity to Momentum: the final stage, in five parts. One small question at a time, from the
// five exercises. Every question is kept, and each one can be skipped.
export default function ClarityMomentum() {
  const [params] = useSearchParams();
  const { status, state } = useClarityState();

  if (status === "loading") return null;
  const part = momentumPartByKey(params.get("part"));
  if (!state || !part) {
    if (!state) {
      return <ClarityAssessment stageKey={MOMENTUM_STAGE_KEY} items={MOMENTUM_ITEMS} inlineGuide />;
    }
    return <MomentumOverview state={state} />;
  }

  const index = MOMENTUM_PARTS.indexOf(part);
  const next = MOMENTUM_PARTS[index + 1];
  return (
    <ClarityAssessment
      key={part.key}
      stageKey={MOMENTUM_STAGE_KEY}
      items={partItems(part)}
      inlineGuide
      title={part.title}
      kicker={`Clarity to Momentum · Part ${index + 1} of ${MOMENTUM_PARTS.length}`}
      intro={part.intro}
      progressLabel={part.title}
      durationLabel={part.duration}
      finishLabel={next ? `Continue to ${next.title}` : "Finish Clarity to Momentum"}
      nextPart={next ? { key: next.key, title: next.title } : null}
      topLink={{ to: "/clarity-lab/dashboard/momentum", label: "All five parts" }}
      renderAbove={index === 0 ? (s) => <MomentumReadingPanel state={s} /> : undefined}
      seedAnswers={seedEarlier}
    />
  );
}
