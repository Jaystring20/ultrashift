import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DiscoveryMap } from "@/components/clarity/DiscoveryMap";
import MeaningSummaryPanel from "@/components/clarity/MeaningSummaryPanel";
import { ClarityBottomNav } from "@/components/clarity/ClarityBottomNav";
import { buildDiscoveryMap, selfLensComplete } from "@/lib/clarity/discoveryMap";
import { downloadDiscoveryMapPdf } from "@/lib/clarity/discoveryMapPdf";
import { useClarityState } from "@/lib/clarity/useClarityState";

// The discovery map opens once the Self lens is complete. Until then it sends people back.
export default function ClarityDiscoveryMap() {
  const { status, state, error, reload } = useClarityState();

  if (status === "loading") return null;
  if (status === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;

  if (!state) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container-narrow">
            <Card>
              <CardContent className="p-6">
                <p className="text-destructive">{error ?? "Something went wrong loading your map."}</p>
                <Button variant="link" className="px-0" onClick={reload}>
                  Try again
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </Layout>
    );
  }

  if (!state.cohortId || !selfLensComplete(state)) {
    return <Navigate to="/clarity-lab/dashboard" replace />;
  }

  const map = buildDiscoveryMap(state);

  return (
    <Layout>
      <Helmet>
        <title>My discovery map | Ultrashift</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
          <h1 className="mb-2">My discovery map</h1>
          <p className="text-muted-foreground mb-8 max-w-2xl">
            A picture built from your own answers. Use it to notice what is there, then bring it to your
            one-on-one. Change any answer in the assessments and the map updates.
          </p>

          <div className="mb-6">
            <Button variant="outline" className="min-h-[44px]" onClick={() => void downloadDiscoveryMapPdf(state)}>
              Download my map (PDF)
            </Button>
          </div>

          <div className="mb-8">
            <MeaningSummaryPanel state={state} />
          </div>

          <DiscoveryMap map={map} />

          <div className="mt-10">
            <Button asChild variant="outline">
              <Link to="/clarity-lab/dashboard">Back to my journey</Link>
            </Button>
          </div>
        </div>
      </section>
      <ClarityBottomNav nextStageKey={null} />
    </Layout>
  );
}
