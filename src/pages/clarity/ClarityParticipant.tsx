import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ChevronDown, Printer } from "lucide-react";
import { checkAdmin } from "@/lib/clarity/admin";
import { loadParticipant, loadParticipantState, type ParticipantRecord } from "@/lib/clarity/participant";
import { JOURNEY_GROUPS, groupProgress, stageTitle } from "@/lib/clarity/journey";
import { STAGES } from "@/lib/clarity/stages";
import { PERSONALITY_PARTS, PERSONALITY_STAGE_KEY } from "@/lib/clarity/personalityAssessment";
import { DiscoveryMap } from "@/components/clarity/DiscoveryMap";
import { buildDiscoveryMap, selfLensComplete } from "@/lib/clarity/discoveryMap";
import { rowsForStage, type FacilitatorRow } from "@/lib/clarity/facilitatorView";
import type { ClarityState } from "@/lib/clarity/store";
import { FacilitatorNotesCard } from "@/components/clarity/FacilitatorNotesCard";
import { getMeaningReading } from "@/lib/clarity/meaningReading";
import MeaningSummaryReview from "@/components/clarity/MeaningSummaryReview";
import { oneOnOneGuide, type CoachGuide } from "@/lib/clarity/oneOnOneGuide";
import { MomentumInsightAdminNote } from "@/components/clarity/MomentumInsightCheck";
import { readInsightFit, readInsightMissing } from "@/lib/clarity/momentumInsight";

type Phase = "loading" | "signed-out" | "forbidden" | "missing" | "ready" | "error";

// Skipped and Not sure are shown as what the person chose. "Not answered" is italic, so the two stay distinct.
function AnswerRow({ row }: { row: FacilitatorRow }) {
  const passedOn = row.status === "skipped" || row.status === "not_sure";
  return (
    <div className="grid gap-1 p-4 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{row.label}</dt>
      <dd className="sm:col-span-2 space-y-1 text-sm">
        <span
          className={`whitespace-pre-wrap ${
            row.answer && !passedOn ? "" : row.answer ? "text-muted-foreground" : "italic text-muted-foreground"
          }`}
        >
          {row.answer ?? "Not answered"}
        </span>
        {row.note && (
          <span className="block whitespace-pre-wrap rounded bg-muted/60 p-2 text-muted-foreground">
            In their words: {row.note}
          </span>
        )}
      </dd>
    </div>
  );
}

// The coach's guide: a profile, the key answers, where they agree or pull apart, questions that
// quote the person, and the commitment. All Momentum answers sit in a panel below.
function GuideBody({ guide }: { guide: CoachGuide }) {
  const bullets = (items: string[], empty: string) =>
    items.length === 0 ? (
      <p className="text-sm text-muted-foreground">{empty}</p>
    ) : (
      <ul className="list-disc pl-5 text-sm space-y-1">
        {items.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    );
  return (
    <div className="space-y-8">
      <section aria-labelledby="guide-profile" className="space-y-2">
        <h3 id="guide-profile" className="text-lg">Profile</h3>
        {bullets(guide.profile, "The profile appears once the Self steps are answered.")}
      </section>
      <section aria-labelledby="guide-key" className="space-y-4">
        <h3 id="guide-key" className="text-lg">Key answers</h3>
        {guide.keyAnswers.map((l) => (
          <div key={l.lens} className="space-y-2">
            <h4 className="font-medium">{l.title}</h4>
            <dl className="divide-y rounded-md border">
              {l.rows.map((r, i) => (
                <AnswerRow key={`${l.lens}-${r.label}-${i}`} row={r} />
              ))}
            </dl>
          </div>
        ))}
      </section>
      <section aria-labelledby="guide-tension" className="space-y-2">
        <h3 id="guide-tension" className="text-lg">Where the answers agree or pull apart</h3>
        {bullets(guide.tensions, "Nothing clashes in the saved answers yet.")}
      </section>
      <section aria-labelledby="guide-questions" className="space-y-2">
        <h3 id="guide-questions" className="text-lg">Questions for this session</h3>
        <ol className="list-decimal pl-5 text-sm space-y-2">
          {guide.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="guide-commitment" className="space-y-2">
        <h3 id="guide-commitment" className="text-lg">Commitment</h3>
        <dl className="divide-y rounded-md border">
          {guide.commitment.map((r, i) => (
            <AnswerRow key={`commit-${r.label}-${i}`} row={r} />
          ))}
        </dl>
      </section>
      <details className="rounded-md border p-4 text-sm">
        <summary className="cursor-pointer font-medium">All Momentum answers</summary>
        <dl className="mt-3 divide-y rounded-md border">
          {guide.allMomentum.map((r, i) => (
            <AnswerRow key={`all-${r.label}-${i}`} row={r} />
          ))}
        </dl>
      </details>
    </div>
  );
}

// The personality step is grouped under its three part names, the same names the map uses.
// Rows that belong to no part (older answers) come last, without a heading.
function groupRows(stageKey: string, rows: FacilitatorRow[]): { title: string | null; rows: FacilitatorRow[] }[] {
  if (stageKey !== PERSONALITY_STAGE_KEY) return [{ title: null, rows }];
  const groups = PERSONALITY_PARTS.map((part) => {
    const questions = new Set(part.items.map((item) => item.question));
    return { title: part.title, rows: rows.filter((row) => questions.has(row.label)) };
  });
  const placed = new Set(groups.flatMap((g) => g.rows));
  return [...groups, { title: null, rows: rows.filter((row) => !placed.has(row)) }];
}

// Each stage is a collapsible block on screen. Printing always shows every answer.
function StageBlock({ state, stageKey, defaultOpen }: { state: ClarityState; stageKey: string; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const rows = rowsForStage(state, stageKey);
  // Only the questions the person is asked now are counted. Older worksheet answers are listed below them.
  const asked = rows.filter((r) => r.asked);
  const earlier = rows.filter((r) => !r.asked);
  const answered = asked.filter((r) => r.status === "answered").length;
  const passedOn = asked.filter((r) => r.status === "skipped" || r.status === "not_sure").length;
  const completedAt = state.completed[stageKey];

  return (
    <div className="rounded-md border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left print:cursor-default"
      >
        <span className="space-y-1">
          <span className="block font-semibold">{stageTitle(stageKey)}</span>
          <span className="block text-xs text-muted-foreground">
            {answered} of {asked.length} answered
            {passedOn > 0 ? ` · ${passedOn} skipped or not sure` : ""}
            {completedAt ? ` · completed ${new Date(completedAt).toLocaleDateString("en-NG")}` : " · not completed"}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform print:hidden ${open ? "rotate-180" : ""}`} />
      </button>
      <dl className={`divide-y border-t ${open ? "" : "hidden"} print:block`}>
        {rows.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No questions for this stage.</p>
        ) : (
          <>
            {groupRows(stageKey, asked).map((group) => (
              <div key={group.title ?? "other"} className="divide-y">
                {group.title && (
                  <div className="px-4 pt-4">
                    <p className="text-sm font-semibold">{group.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {group.rows.filter((r) => r.status === "answered").length} of {group.rows.length} answered
                    </p>
                  </div>
                )}
                {group.rows.map((row, i) => (
                  <AnswerRow key={`${row.label}-${i}`} row={row} />
                ))}
              </div>
            ))}
            {earlier.length > 0 && (
              <div className="p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Earlier worksheet answers
                </p>
                <p className="text-xs text-muted-foreground">Not counted above. Shown because they hold an answer.</p>
              </div>
            )}
            {earlier.map((row, i) => (
              <AnswerRow key={`earlier-${row.label}-${i}`} row={row} />
            ))}
          </>
        )}
      </dl>
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="mt-1 text-lg font-semibold">{value}</dd>
      </CardContent>
    </Card>
  );
}

// The loaded participant's responses. Takes data as props, so it can be shown without a sign-in.
export function ParticipantReady({ participant, state }: { participant: ParticipantRecord; state: ClarityState }) {
  const groups = groupProgress(state);
  const doneCount = STAGES.filter((s) => state.completed[s.key]).length;
  const currentPart = groups.find((g) => g.status !== "complete")?.group.label ?? "All parts complete";
  const hasAccount = Boolean(participant.user_id);

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Participant responses</p>
          <h1 className="mb-2">{participant.full_name || participant.email}</h1>
          <p className="text-muted-foreground">{participant.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
          <Printer className="h-4 w-4 mr-1" /> Print full responses
        </Button>
      </header>

      <dl className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
        <SummaryTile label="Stages complete" value={`${doneCount} of ${STAGES.length}`} />
        <SummaryTile label="Current part" value={currentPart} />
        <SummaryTile
          label="Payment"
          value={participant.payment_status === "confirmed" ? "Confirmed" : "Awaiting confirmation"}
        />
      </dl>

      {hasAccount && participant.user_id && (
        <MeaningSummaryReview participantId={participant.user_id} />
      )}

      <MomentumInsightAdminNote fit={readInsightFit(state)} missing={readInsightMissing(state)} />

      {!hasAccount && (
        <Card>
          <CardContent className="p-6">
            <p>This participant has not signed in yet, so there are no answers to show.</p>
          </CardContent>
        </Card>
      )}

      {hasAccount && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <h2 className="text-xl">For the one-on-one</h2>
              <p className="text-sm text-muted-foreground">
                Built from the results and notes on this page. Read it top to bottom.
              </p>
            </div>
            <GuideBody guide={oneOnOneGuide(state)} />
          </CardContent>
        </Card>
      )}

      {hasAccount && <FacilitatorNotesCard enrolmentId={participant.id} />}

      {hasAccount && getMeaningReading(state) && (
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-xl">Personal reading</h2>
            <p className="text-sm text-muted-foreground">Built from the participant's saved answers.</p>
            <p className="font-medium">{getMeaningReading(state)!.combined.headline}</p>
            {getMeaningReading(state)!.combined.quotes.length > 0 && (
              <ul className="list-disc pl-5 text-sm space-y-1">
                {getMeaningReading(state)!.combined.quotes.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            )}
            <p className="text-sm">
              <span className="font-semibold">Question to bring: </span>
              {getMeaningReading(state)!.combined.question}
            </p>
          </CardContent>
        </Card>
      )}

      {hasAccount && selfLensComplete(state) && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl">Discovery map</h2>
                <p className="text-sm text-muted-foreground">
                  Built from the participant's own Self answers. Read it with them in the one-on-one.
                </p>
              </div>
              <Badge variant="secondary">Self complete</Badge>
            </div>
            <DiscoveryMap map={buildDiscoveryMap(state)} />
          </CardContent>
        </Card>
      )}

      {hasAccount && (
        <section aria-labelledby="all-answers" className="space-y-6">
          <h2 id="all-answers" className="text-xl">All answers</h2>
          {JOURNEY_GROUPS.map((group) => {
            const gp = groups.find((g) => g.group.key === group.key);
            return (
              <Card key={group.key} aria-labelledby={`admin-${group.key}`}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 id={`admin-${group.key}`} className="text-lg font-semibold">
                      {group.label}
                    </h3>
                    <Badge variant="outline">{gp ? `${gp.done} of ${gp.total} complete` : ""}</Badge>
                  </div>
                  {group.stageKeys.map((key) => (
                    <StageBlock key={key} state={state} stageKey={key} defaultOpen={false} />
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}
    </>
  );
}

export default function ClarityParticipant() {
  const { enrolmentId = "" } = useParams();
  const [phase, setPhase] = useState<Phase>("loading");
  const [participant, setParticipant] = useState<ParticipantRecord | null>(null);
  const [state, setState] = useState<ClarityState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const admin = await checkAdmin();
        if (cancelled) return;
        if (admin === null) return setPhase("signed-out");
        if (!admin) return setPhase("forbidden");
        const row = await loadParticipant(enrolmentId);
        if (cancelled) return;
        if (!row) return setPhase("missing");
        const loaded = await loadParticipantState(row);
        if (cancelled) return;
        setParticipant(row);
        setState(loaded);
        setPhase("ready");
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Could not load this participant.");
        setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enrolmentId]);

  if (phase === "loading") return null;
  if (phase === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;

  const shell = (children: React.ReactNode) => (
    <Layout>
      <Helmet>
        <title>Participant responses | Clarity Lab | Ultrashift</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <section className="section-padding">
        <div className="container-narrow space-y-8">
          <Button asChild variant="ghost" size="sm" className="px-0 print:hidden">
            <Link to="/clarity-lab/admin">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to admin
            </Link>
          </Button>
          {children}
        </div>
      </section>
    </Layout>
  );

  if (phase === "forbidden") return shell(<p>This page is for the facilitator only.</p>);
  if (phase === "missing") return shell(<p>No participant found for this link.</p>);
  if (phase === "error") return shell(<p className="text-destructive">{error}</p>);
  if (!participant || !state) return null;

  return shell(<ParticipantReady participant={participant} state={state} />);
}
