import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer } from "lucide-react";
import { checkAdmin } from "@/lib/clarity/admin";
import { loadParticipant, loadParticipantState, type ParticipantRecord } from "@/lib/clarity/participant";
import { JOURNEY_GROUPS, groupProgress, stageTitle } from "@/lib/clarity/journey";
import { findStage, STAGES } from "@/lib/clarity/stages";
import { MOMENTUM_EXERCISES, momentumFieldKey } from "@/lib/clarity/momentumWorksheet";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { DiscoveryMap } from "@/components/clarity/DiscoveryMap";
import { buildDiscoveryMap, selfLensComplete } from "@/lib/clarity/discoveryMap";

type Phase = "loading" | "signed-out" | "forbidden" | "missing" | "ready" | "error";

interface Row {
  key: string;
  label: string;
}

// The questions a stage asks, in the order the participant sees them.
function questionsFor(stageKey: string): Row[] {
  if (stageKey === "momentum") {
    return MOMENTUM_EXERCISES.flatMap((ex) =>
      ex.fields.map((f) => ({ key: momentumFieldKey(ex.id, f.key), label: `${ex.title}: ${f.label}` })),
    );
  }
  return (findStage(stageKey)?.fields ?? []).map((f) => ({ key: f.key, label: f.label }));
}

// Answers saved under a stage that no question above names (for example guided answers).
function extraKeys(state: ClarityState, stageKey: string, known: Set<string>): Row[] {
  const prefix = `${stageKey}.`;
  return Object.keys(state.entries)
    .filter((k) => k.startsWith(prefix) && !known.has(k.slice(prefix.length)))
    .map((k) => k.slice(prefix.length))
    .sort()
    .map((key) => ({ key, label: key.replace(/_/g, " ") }));
}

function display(value: string | boolean | undefined): { text: string; empty: boolean } {
  if (value === undefined) return { text: "Not answered", empty: true };
  if (typeof value === "boolean") return { text: value ? "Yes" : "No", empty: false };
  const trimmed = value.trim();
  if (!trimmed) return { text: "Not answered", empty: true };
  return { text: trimmed, empty: false };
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

function StageAnswers({ state, stageKey }: { state: ClarityState; stageKey: string }) {
  const questions = questionsFor(stageKey);
  const known = new Set(questions.map((q) => q.key));
  const rows = [...questions, ...extraKeys(state, stageKey, known)];
  const completedAt = state.completed[stageKey];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold">{stageTitle(stageKey)}</h3>
        {completedAt ? (
          <Badge variant="secondary">
            Completed {new Date(completedAt).toLocaleDateString("en-NG")}
          </Badge>
        ) : (
          <Badge variant="outline">Not completed</Badge>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No answers saved for this stage.</p>
      ) : (
        <dl className="divide-y rounded-md border">
          {rows.map((row) => {
            const value = display(latestValue(state, stageKey, row.key));
            return (
              <div key={row.key} className="grid gap-1 p-4 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-medium text-muted-foreground">{row.label}</dt>
                <dd
                  className={`sm:col-span-2 whitespace-pre-wrap text-sm ${value.empty ? "italic text-muted-foreground" : ""}`}
                >
                  {value.text}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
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
          <Button asChild variant="ghost" size="sm" className="px-0">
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

  const doneCount = STAGES.filter((s) => state.completed[s.key]).length;
  const hasAccount = Boolean(participant.user_id);

  const groupStates = groupProgress(state);
  const currentPart = groupStates.find((g) => g.status !== "complete")?.group.label ?? "All parts complete";

  return shell(
    <>
      <header className="flex flex-wrap items-start justify-between gap-4 print:block">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Participant responses</p>
          <h1 className="mb-2">{participant.full_name || participant.email}</h1>
          <p className="text-muted-foreground">{participant.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
          <Printer className="h-4 w-4 mr-1" /> Print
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

      {!hasAccount && (
        <Card>
          <CardContent className="p-6">
            <p>This participant has not signed in yet, so there are no answers to show.</p>
          </CardContent>
        </Card>
      )}

      {hasAccount && selfLensComplete(state) && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <h2 className="text-xl">Discovery map</h2>
              <p className="text-sm text-muted-foreground">
                Built from the participant's own Self answers. Read it with them in the one-on-one.
              </p>
            </div>
            <DiscoveryMap map={buildDiscoveryMap(state)} />
          </CardContent>
        </Card>
      )}

      {hasAccount && (
        <div className="grid gap-6">
          {JOURNEY_GROUPS.map((group) => {
            const gp = groupStates.find((g) => g.group.key === group.key);
            return (
              <Card key={group.key} aria-labelledby={`admin-${group.key}`}>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 id={`admin-${group.key}`} className="text-xl">
                      {group.label}
                    </h2>
                    <Badge variant="outline">
                      {gp ? `${gp.done} of ${gp.total} complete` : ""}
                    </Badge>
                  </div>
                  {group.stageKeys.map((key) => (
                    <StageAnswers key={key} state={state} stageKey={key} />
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>,
  );
}
