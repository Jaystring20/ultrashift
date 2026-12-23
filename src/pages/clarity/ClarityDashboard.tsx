import { useEffect, useState } from "react";
import { loadMyPayment, type MyPayment } from "@/lib/clarity/payment";
import SetPassword from "@/components/clarity/SetPassword";
import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { STAGES } from "@/lib/clarity/stages";
import { JourneyLenses } from "@/components/clarity/JourneyLenses";
import { exportLensPdf } from "@/lib/clarity/exportPdf";
import { ClarityBottomNav } from "@/components/clarity/ClarityBottomNav";
import { isStageUnlocked } from "@/lib/clarity/store";
import { selfLensComplete } from "@/lib/clarity/discoveryMap";
import { checkAdmin } from "@/lib/clarity/admin";
import { loadEarnedBadges, type EarnedBadge } from "@/lib/clarity/badges";
import { useClarityState } from "@/lib/clarity/useClarityState";
import { supabase } from "@/lib/supabase";

const stageKeys = STAGES.map((s) => s.key);

const naira = (n: number | null | undefined) =>
  n == null ? "—" : `₦${Number(n).toLocaleString("en-NG")}`;

function PaymentCard({ payment }: { payment: MyPayment }) {
  const paid = payment.payment_status === "confirmed";
  return (
    <Card className="mb-8">
      <CardContent className="p-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Payment</p>
          <p className="font-semibold">
            {paid ? "Payment confirmed" : "Awaiting payment confirmation"}
          </p>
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
      </CardContent>
    </Card>
  );
}

export default function ClarityDashboard() {
  const { status, state, error, reload } = useClarityState();
  const [payment, setPayment] = useState<MyPayment | null>(null);

  useEffect(() => {
    if (status !== "ready") return;
    loadMyPayment()
      .then(setPayment)
      .catch(() => setPayment(null));
  }, [status]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);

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

  const nextStageKey =
    state && STAGES.find((st) => isStageUnlocked(state, stageKeys, st.key) && !state.completed[st.key])?.key;

  return (
    <Layout>
      <Helmet>
        <title>Clarity Lab Dashboard | Ultrashift</title>
        <meta name="robots" content="noindex" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">
                Clarity Lab
              </p>
              <h1 className="mb-2">Clarity of Self</h1>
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
          </div>

          {status === "error" && (
            <Card className="mb-6 border-destructive">
              <CardContent className="p-6">
                <p className="text-destructive">{error}</p>
                <Button variant="link" className="px-0" onClick={reload}>
                  Try again
                </Button>
              </CardContent>
            </Card>
          )}

          {payment && <PaymentCard payment={payment} />}

          <SetPassword />

          {state && !state.cohortId && (
            <Card>
              <CardContent className="p-6">
                <p>
                  Your account is not enrolled in a cohort yet. Ask your facilitator to add
                  you, then refresh this page.
                </p>
              </CardContent>
            </Card>
          )}

          {state?.cohortId && (
            <>
              <p className="text-muted-foreground mb-2 max-w-2xl">
                Work through each stage in order. Each stage saves as you go, and the next
                one opens when the current one is complete.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                {STAGES.filter((s) => state.completed[s.key]).length} of {STAGES.length}{" "}
                stages complete.
              </p>

              <JourneyLenses
                completed={state.completed}
                onExport={(lensKey) => exportLensPdf(state, lensKey)}
              />

              <Card className="mb-10">
                <CardContent className="p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">My discovery map</p>
                    <p className="text-sm text-muted-foreground">
                      {selfLensComplete(state)
                        ? "A picture of your temperament and what you noticed, built from your own answers."
                        : "Unlocks when the Self lens is complete."}
                    </p>
                  </div>
                  {selfLensComplete(state) ? (
                    <Button asChild variant="outline" className="min-h-[44px]">
                      <Link to="/clarity-lab/dashboard/map">Open my map</Link>
                    </Button>
                  ) : (
                    <Badge variant="outline">
                      <Lock className="h-4 w-4 mr-1" /> Locked
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {badges.length > 0 && (
                <div id="badges" className="flex flex-wrap gap-2 mb-10" aria-label="Your badges">
                  {badges.map((b) => (
                    <Badge key={b.key} variant="secondary">
                      {b.name}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                {STAGES.map((stage, i) => {
                  const unlocked = isStageUnlocked(state, stageKeys, stage.key);
                  const done = Boolean(state.completed[stage.key]);
                  const body = (
                    <CardContent className="p-6 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                          Stage {i} · {stage.slides}
                        </p>
                        <h2 className="text-lg font-semibold">{stage.title}</h2>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {done ? (
                          <Badge variant="secondary">
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Complete
                          </Badge>
                        ) : unlocked ? (
                          <Badge>
                            Open <ArrowRight className="h-4 w-4 ml-1" />
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            <Lock className="h-4 w-4 mr-1" /> Locked
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  );

                  return unlocked ? (
                    <Link key={stage.key} to={`/clarity-lab/dashboard/${stage.key}`} className="block">
                      <Card className="hover:shadow-md transition-shadow">{body}</Card>
                    </Link>
                  ) : (
                    <Card key={stage.key} className="opacity-60">
                      {body}
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
      <ClarityBottomNav nextStageKey={nextStageKey ?? null} />
    </Layout>
  );
}
