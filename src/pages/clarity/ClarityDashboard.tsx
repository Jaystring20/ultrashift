import { useEffect, useState } from "react";
import { loadMyPayment, type MyPayment } from "@/lib/clarity/payment";
import SetPassword from "@/components/clarity/SetPassword";
import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { STAGES, LENSES } from "@/lib/clarity/stages";
import { exportLensPdf } from "@/lib/clarity/exportPdf";
import { ClarityBottomNav } from "@/components/clarity/ClarityBottomNav";
import { checkAdmin } from "@/lib/clarity/admin";
import { loadEarnedBadges, type EarnedBadge } from "@/lib/clarity/badges";
import { useClarityState } from "@/lib/clarity/useClarityState";
import type { ClarityState } from "@/lib/clarity/store";
import {
  JOURNEY_GROUPS,
  groupProgress,
  isMomentumUnlocked,
  stageOpen,
  type GroupProgress,
} from "@/lib/clarity/journey";
import { supabase } from "@/lib/supabase";
import { selfLensComplete } from "@/lib/clarity/discoveryMap";
import { PERSONALITY_PARTS, PERSONALITY_STAGE_KEY } from "@/lib/clarity/personalityAssessment";
import { pendingParts } from "@/lib/clarity/personalityParts";

const naira = (n: number | null | undefined) =>
  n == null ? "—" : `₦${Number(n).toLocaleString("en-NG")}`;

// Groups that have a worksheet PDF. Momentum's answers are a plan, exported elsewhere.
const PDF_LENSES = new Set(LENSES.map((l) => l.key));

function PaymentPanel({ payment }: { payment: MyPayment }) {
  const paid = payment.payment_status === "confirmed";
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">{paid ? "Payment confirmed" : "Awaiting payment confirmation"}</p>
        <p className="text-sm text-muted-foreground">
          {naira(payment.base_price_ngn)}
          {payment.discount_ngn > 0 ? ` less ${naira(payment.discount_ngn)} discount` : ""}
          {" = "}
          {naira(payment.amount_due_ngn)}
          {paid && payment.confirmed_at
            ? ` · confirmed ${new Date(payment.confirmed_at).toLocaleDateString("en-NG")}`
            : ""}
        </p>
      </div>
      <Badge variant={paid ? "default" : "secondary"}>{paid ? "Paid" : "Pending"}</Badge>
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

const STATUS_LABEL = {
  complete: "Complete",
  "in-progress": "In progress",
  "not-started": "Not started",
  locked: "Locked",
} as const;

function nextStepText(p: GroupProgress, previousLabel: string | null): string {
  if (p.status === "complete") return "Everything in this group is saved.";
  if (p.status === "locked") {
    return previousLabel
      ? `Finish ${previousLabel} to open this group.`
      : "Finish the group before this one to open it.";
  }
  if (p.nextStageKey) {
    const stage = STAGES.find((s) => s.key === p.nextStageKey);
    if (stage) return `Next: ${stage.title}, about ${stage.minutes} minutes.`;
  }
  return "Open the first stage to begin.";
}

function GroupCard({
  p,
  previousLabel,
  state,
  onExport,
}: {
  p: GroupProgress;
  previousLabel: string | null;
  state: ClarityState;
  onExport: () => void;
}) {
  const { group, status, done, total } = p;
  const pct = Math.round((done / total) * 100);
  const hasPdf = PDF_LENSES.has(group.key) && done > 0;
  const groupNumber = JOURNEY_GROUPS.indexOf(group) + 1;

  return (
    <Card id={`group-${group.key}`} aria-labelledby={`group-${group.key}-title`}>
      <CardContent className="p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Part {groupNumber} of {JOURNEY_GROUPS.length}
            </p>
            <h2 id={`group-${group.key}-title`} className="text-xl font-semibold">
              {group.label}
            </h2>
            <p className="text-sm text-muted-foreground">{group.summary}</p>
          </div>
          <Badge variant={status === "complete" ? "secondary" : status === "locked" ? "outline" : "default"}>
            {status === "complete" && <CheckCircle2 className="h-4 w-4 mr-1" />}
            {status === "locked" && <Lock className="h-4 w-4 mr-1" />}
            {STATUS_LABEL[status]}
          </Badge>
        </div>

        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>
              {done} of {total} stages complete
            </span>
            <span>{pct}%</span>
          </div>
          <Progress value={pct} aria-label={`${group.label} progress`} />
        </div>

        <p className="text-sm">{nextStepText(p, previousLabel)}</p>

        <ol className="divide-y rounded-md border" aria-label={`${group.label} stages`}>
          {group.stageKeys.map((key, i) => {
            const stage = STAGES.find((s) => s.key === key);
            if (!stage) return null;
            const isDone = Boolean(state.completed[key]);
            const open = stageOpen(state, key);
            // Someone who finished Personality before its newer parts existed keeps the stage
            // complete, and sees the new parts waiting here.
            const waiting = key === PERSONALITY_STAGE_KEY && isDone ? pendingParts(state) : [];
            const row = (
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {group.label} · Step {i + 1} of {group.stageKeys.length}
                  </p>
                  <p className="font-medium">{stage.title}</p>
                </div>
                {isDone && waiting.length > 0 ? (
                  <Badge>New parts</Badge>
                ) : isDone ? (
                  <Badge variant="secondary">
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Complete
                  </Badge>
                ) : open ? (
                  <Badge>
                    Open <ArrowRight className="h-4 w-4 ml-1" />
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    <Lock className="h-4 w-4 mr-1" /> Locked
                  </Badge>
                )}
              </div>
            );
            return (
              <li key={key} className={open ? "" : "opacity-60"}>
                {open ? (
                  <Link to={`/clarity-lab/dashboard/${key}`} className="block hover:bg-muted/50">
                    {row}
                  </Link>
                ) : (
                  row
                )}
                {isDone && key === PERSONALITY_STAGE_KEY && waiting.length === 0 && (
                  <div className="px-4 pb-4 text-sm">
                    <Link
                      to={`/clarity-lab/dashboard/personality/assessment?part=${PERSONALITY_PARTS[0].key}`}
                      className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4"
                    >
                      Redo {PERSONALITY_PARTS[0].title}
                    </Link>
                  </div>
                )}
                {waiting.length > 0 && (
                  <div className="space-y-2 px-4 pb-4 text-sm">
                    <p>
                      New questions are waiting:{" "}
                      {waiting.map((w) => `${w.part.title} (${w.done} of ${w.total})`).join(" and ")}. Everything
                      you answered before is kept.
                    </p>
                    <Link
                      to={`/clarity-lab/dashboard/personality/assessment?part=${waiting[0].part.key}`}
                      className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4"
                    >
                      Start {waiting[0].part.title}
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {hasPdf && (
          <Button variant="outline" size="sm" className="min-h-[44px]" onClick={onExport}>
            Download {group.label} PDF
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function ClarityDashboard() {
  const { status, state, error, reload } = useClarityState();
  const [payment, setPayment] = useState<MyPayment | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);

  useEffect(() => {
    if (status !== "ready") return;
    loadMyPayment()
      .then(setPayment)
      .catch(() => setPayment(null));
  }, [status]);

  useEffect(() => {
    checkAdmin()
      .then((admin) => setIsAdmin(admin === true))
      .catch(() => setIsAdmin(false));
  }, []);

  useEffect(() => {
    loadEarnedBadges()
      .then(setBadges)
      .catch(() => setBadges([]));
  }, [state]);

  if (status === "loading") return null;
  if (status === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;

  const signOut = async () => {
    await supabase.auth.signOut();
    reload();
  };

  const progress = state?.cohortId ? groupProgress(state) : [];
  const current = progress.find((p) => p.status !== "complete") ?? null;
  const totalDone = STAGES.filter((s) => state?.completed[s.key]).length;
  const paid = payment?.payment_status === "confirmed";

  return (
    <Layout>
      <Helmet>
        <title>Clarity Lab Dashboard | Ultrashift</title>
        <meta name="robots" content="noindex" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow space-y-10">
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
              <h1 className="mb-2">Moving from Clarity of Self to Momentum</h1>
              {state?.cohortId && (
                <p className="text-muted-foreground max-w-2xl">
                  {current
                    ? `You are in ${current.group.label}: ${totalDone} of ${STAGES.length} stages complete.`
                    : "Every stage is complete. Download your PDFs below."}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/clarity-lab/admin">Admin</Link>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={signOut}>
                Sign out
              </Button>
            </div>
          </header>

          {state?.cohortId && (
            <dl className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
              <SummaryTile label="Stages complete" value={`${totalDone} of ${STAGES.length}`} />
              <SummaryTile
                label="Current part"
                value={current ? current.group.label : "All parts complete"}
              />
              <SummaryTile
                label="Payment"
                value={paid ? "Confirmed" : payment ? "Awaiting confirmation" : "Not set up"}
              />
            </dl>
          )}

          {state?.cohortId && selfLensComplete(state) && (
            <Card className="border-primary/40">
              <CardContent className="p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">Your discovery map is ready</p>
                  <p className="text-sm text-muted-foreground">
                    A picture built from your Self answers. Use it to prepare for your one-on-one.
                  </p>
                </div>
                <Button asChild className="min-h-[44px] shrink-0">
                  <Link to="/clarity-lab/dashboard/map">Open my discovery map</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {status === "error" && (
            <Card className="border-destructive">
              <CardContent className="p-6">
                <p className="text-destructive">{error}</p>
                <Button variant="link" className="px-0" onClick={reload}>
                  Try again
                </Button>
              </CardContent>
            </Card>
          )}

          {payment && !paid && (
            <Card>
              <CardContent className="p-6">
                <PaymentPanel payment={payment} />
              </CardContent>
            </Card>
          )}

          {state && !state.cohortId && (
            <Card>
              <CardContent className="p-6">
                <p>
                  Your account is not enrolled in a cohort yet. Ask your facilitator to add you, then
                  refresh this page.
                </p>
              </CardContent>
            </Card>
          )}

          {state?.cohortId && (
            <section aria-labelledby="journey-heading" className="space-y-4">
              <h2 id="journey-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Your journey
              </h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {progress.map((p, i) => (
                  <GroupCard
                    key={p.group.key}
                    p={p}
                    previousLabel={i > 0 ? progress[i - 1].group.label : null}
                    state={state}
                    onExport={() => exportLensPdf(state, p.group.key)}
                  />
                ))}
              </div>
              {!isMomentumUnlocked(state) && (
                <p className="text-sm text-muted-foreground">
                  Momentum opens when Strategy is complete and your personal reading is ready.
                </p>
              )}
            </section>
          )}

          <section aria-labelledby="account-heading" className="space-y-4">
            <h2 id="account-heading" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Account
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {payment && paid && (
                <Card>
                  <CardContent className="p-6">
                    <PaymentPanel payment={payment} />
                  </CardContent>
                </Card>
              )}
              <SetPassword />
              {badges.length > 0 && (
                <Card className="lg:col-span-2">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-3">Your badges</h3>
                    <div id="badges" className="flex flex-wrap gap-2" aria-label="Your badges">
                      {badges.map((b) => (
                        <Badge key={b.key} variant="secondary">
                          {b.name}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </section>
        </div>
      </section>
      <ClarityBottomNav nextStageKey={current?.nextStageKey ?? null} />
    </Layout>
  );
}
