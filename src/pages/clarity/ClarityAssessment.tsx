import { useRef, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import AssessmentFlow from "@/components/clarity/AssessmentFlow";
import { STAGES, findStage } from "@/lib/clarity/stages";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_STAGE_KEY,
  AssessmentItem,
  Answers,
  AnswerPatch,
  answer2Field,
  answerField,
  noteField,
} from "@/lib/clarity/assessment";
import {
  ClarityState,
  isStageUnlocked,
  latestValue,
  loadClarityState,
  markStageComplete,
  saveFields,
} from "@/lib/clarity/store";
import { useClarityState } from "@/lib/clarity/useClarityState";

const stageKeys = STAGES.map((s) => s.key);

// A request that never answers must not hold the write queue or the Continue button forever.
// After this long the save counts as failed, the person sees a message, and can try again.
const WRITE_TIMEOUT_MS = 15000;

function withTimeout<T>(task: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("This is taking longer than usual.")), ms);
  });
  return Promise.race([task, late]).finally(() => clearTimeout(timer));
}

function initialAnswers(state: ClarityState, stageKey: string, items: AssessmentItem[]): Answers {
  const out: Answers = {};
  for (const item of items) {
    const answer = latestValue(state, stageKey, answerField(item.id));
    const answer2 = latestValue(state, stageKey, answer2Field(item.id));
    const note = latestValue(state, stageKey, noteField(item.id));
    out[item.id] = {
      answer: typeof answer === "string" && answer !== "" ? answer : undefined,
      answer2: typeof answer2 === "string" && answer2 !== "" ? answer2 : undefined,
      note: typeof note === "string" ? note : "",
    };
  }
  return out;
}

// Fills an item only where nothing is saved yet, so a later choice always wins.
function withSeed(base: Answers, seed: Answers | undefined): Answers {
  if (!seed) return base;
  const out: Answers = { ...base };
  for (const [id, s] of Object.entries(seed)) {
    const cur = out[id] ?? { note: "" };
    out[id] = {
      answer: cur.answer ?? s.answer,
      answer2: cur.answer2,
      note: cur.note !== "" ? cur.note : s.note,
    };
  }
  return out;
}

export interface ClarityAssessmentProps {
  // Defaults to the Frame assessment. Step 3 passes its own stage key and items.
  stageKey?: string;
  items?: AssessmentItem[];
  intro?: string; // overrides the stage's intro text on the opening card
  inlineGuide?: boolean; // no opening card: start at the first question, guide shown on it
  // A part of a multi-part step (personality). These override the stage's own wording.
  title?: string;
  kicker?: string;
  progressLabel?: string;
  finishLabel?: string;
  durationLabel?: string;
  // When set, finishing this part opens the next one on the same step and the stage is not
  // completed yet. When absent, finishing completes the stage, as before.
  nextPart?: { key: string; title: string } | null;
  // A link shown above the flow, for example back to an earlier part.
  topLink?: { to: string; label: string } | null;
  // Content shown above the flow, from the saved state (Momentum's combined reading).
  renderAbove?: (state: ClarityState) => ReactNode;
  // Answers to start from when the person has none saved yet (carried over from an earlier step).
  seedAnswers?: (state: ClarityState) => Answers;
}

export default function ClarityAssessment({
  stageKey = ASSESSMENT_STAGE_KEY,
  items = ASSESSMENT_ITEMS,
  intro,
  inlineGuide = false,
  title,
  kicker,
  progressLabel,
  finishLabel,
  durationLabel,
  nextPart = null,
  topLink = null,
  renderAbove,
  seedAnswers,
}: ClarityAssessmentProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { status, state, error, reload } = useClarityState();
  const stage = findStage(stageKey);

  // Writes run one after another. Each write reads the latest entries first, so the
  // version numbers stay correct even when a note and an option are saved close together.
  const queue = useRef<Promise<void>>(Promise.resolve());

  const enqueue = (task: () => Promise<void>) => {
    const run = queue.current.then(() => withTimeout(task(), WRITE_TIMEOUT_MS));
    queue.current = run.catch(() => undefined);
    return run;
  };

  const onSave = (itemId: string, patch: AnswerPatch) =>
    enqueue(async () => {
      const fresh = await loadClarityState();
      if (!fresh || !fresh.cohortId) throw new Error("Not enrolled in a cohort");
      const values: Record<string, string> = {};
      if (patch.answer !== undefined) values[answerField(itemId)] = patch.answer;
      if (patch.answer2 !== undefined) {
        // The second pick is written only when there is one, or when a previous one must be cleared.
        const previous = latestValue(fresh, stageKey, answer2Field(itemId));
        if (patch.answer2 !== "" || previous !== undefined) values[answer2Field(itemId)] = patch.answer2;
      }
      if (patch.note !== undefined) {
        const note = patch.note.trim();
        const previous = latestValue(fresh, stageKey, noteField(itemId));
        // Do not write an empty note as a first version: it adds nothing.
        if (note !== "" || previous !== undefined) values[noteField(itemId)] = note;
      }
      await saveFields(fresh, stageKey, values);
    });

  const onFinish = () =>
    enqueue(async () => {
      const fresh = await loadClarityState();
      if (!fresh || !fresh.cohortId) throw new Error("Not enrolled in a cohort");
      if (nextPart) {
        // More parts to come on this step: open the next one. The stage is not complete yet.
        navigate(`${location.pathname}?part=${nextPart.key}`);
        return;
      }
      await markStageComplete(fresh, stageKey);
      const idx = stageKeys.indexOf(stageKey);
      const nextKey = stageKeys[idx + 1];
      navigate(nextKey ? `/clarity-lab/dashboard/${nextKey}` : "/clarity-lab/dashboard");
    });

  if (status === "loading") return null;
  if (status === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;
  if (status === "error" || !state) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container-narrow max-w-3xl">
            <p className="text-muted-foreground">
              {error ?? "We could not load this right now."}
            </p>
            <button type="button" className="underline mt-2" onClick={reload}>
              Try again
            </button>
          </div>
        </section>
      </Layout>
    );
  }
  if (!stage || !state.cohortId) return <Navigate to="/clarity-lab/dashboard" replace />;
  if (!isStageUnlocked(state, stageKeys, stage.key)) {
    return <Navigate to="/clarity-lab/dashboard" replace />;
  }

  return (
    <Layout>
      <Helmet>
        <title>{`${stage.title} | Clarity Lab`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      {renderAbove && (
        <div className="container-narrow max-w-xl px-5 pt-6">{renderAbove(state)}</div>
      )}
      {topLink && (
        <div className="container-narrow max-w-xl px-5 pt-6">
          <Link
            to={topLink.to}
            className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-4"
          >
            {topLink.label}
          </Link>
        </div>
      )}
      <AssessmentFlow
        kicker={kicker ?? `${stage.kicker} · ${stage.slides}`}
        title={title ?? stage.title}
        intro={intro ?? stage.intro}
        inlineGuide={inlineGuide}
        progressLabel={progressLabel}
        finishLabel={finishLabel}
        durationLabel={durationLabel}
        items={items}
        initialAnswers={withSeed(initialAnswers(state, stageKey, items), seedAnswers?.(state))}
        onSave={onSave}
        onFinish={onFinish}
        onLeaveForNow={() => navigate("/clarity-lab/dashboard")}
      />
    </Layout>
  );
}
