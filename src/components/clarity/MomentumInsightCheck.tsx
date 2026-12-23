import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { fetchApprovedSummaries, type ApprovedSummary } from "@/lib/clarity/meaningSummary";
import { MOMENTUM_STAGE_KEY } from "@/lib/clarity/momentumWorksheet";
import {
  CHANGE_LINKS,
  FIT_OPTIONS,
  INSIGHT_FIT_FIELD,
  INSIGHT_MISSING_FIELD,
  MAP_LINK,
  fitLabel,
  type InsightFit,
} from "@/lib/clarity/momentumInsight";
import { combinedReading, readInsightFit, readInsightMissing } from "@/lib/clarity/momentumInsight";
import { saveFields, type ClarityState } from "@/lib/clarity/store";
import type { MeaningReading } from "@/lib/clarity/meaningReading";
import { useToast } from "@/hooks/use-toast";

export interface InsightViewProps {
  reading: MeaningReading | null;
  approvedBody: string | null;
  fit: InsightFit | null;
  missing: string;
  busy: boolean;
  onFit: (fit: InsightFit) => void;
  onMissing: (text: string) => void;
  onSave: () => void;
}

// Presentational: what the person sees. No data access here.
export function MomentumInsightView({
  reading,
  approvedBody,
  fit,
  missing,
  busy,
  onFit,
  onMissing,
  onSave,
}: InsightViewProps) {
  return (
    <section aria-labelledby="insight-heading" className="space-y-5">
      <div>
        <p className="text-sm uppercase tracking-wide text-muted-foreground">Start here</p>
        <h2 id="insight-heading" className="text-xl font-semibold mt-1">
          Does this sound like you?
        </h2>
        <p className="text-muted-foreground mt-2">
          This is your combined insight from Self, Situation and Strategy. Check it before you plan.
        </p>
      </div>

      {!reading ? (
        <Card>
          <CardContent className="p-5 space-y-3">
            <p>Your insight appears once Self, Situation and Strategy are complete.</p>
            <Link to={MAP_LINK} className="text-primary underline">
              Open my discovery map
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-5 space-y-4">
            {approvedBody ? (
              <>
                <p className="text-xs text-muted-foreground">Written from your answers and approved by your facilitator</p>
                <p className="whitespace-pre-line">{approvedBody}</p>
              </>
            ) : (
              <>
                <p className="font-semibold">{reading.headline}</p>
                {reading.quotes.map((q) => (
                  <blockquote key={q} className="border-l-2 pl-3 text-muted-foreground">
                    “{q}”
                  </blockquote>
                ))}
                {reading.gap && <p className="text-sm text-muted-foreground">{reading.gap}</p>}
                <p>{reading.question}</p>
              </>
            )}
            <Link to={MAP_LINK} className="text-primary underline text-sm">
              See the full discovery map
            </Link>
          </CardContent>
        </Card>
      )}

      {reading && (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="font-medium">Does this fit you?</legend>
            <div role="radiogroup" className="flex flex-wrap gap-2">
              {FIT_OPTIONS.map((o) => (
                <Button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={fit === o.value}
                  variant={fit === o.value ? "default" : "outline"}
                  onClick={() => onFit(o.value)}
                  disabled={busy}
                >
                  {o.label}
                </Button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="insight-missing" className="font-medium">
              What is missing or not quite right? <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <Textarea
              id="insight-missing"
              rows={3}
              maxLength={1000}
              value={missing}
              onChange={(e) => onMissing(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={onSave} disabled={busy || fit === null}>
              Save my answer
            </Button>
            <span className="text-sm text-muted-foreground">
              Not sure? Pick “Partly” and carry on. You can change your answers in any stage.
            </span>
          </div>

          <details className="text-sm">
            <summary className="cursor-pointer text-primary">Change an answer</summary>
            <ul className="mt-2 space-y-1">
              {CHANGE_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
}

// Loads the reading and any approved summary, and saves the person's answer.
export default function MomentumInsightCheck({
  state,
  onSaved,
}: {
  state: ClarityState;
  onSaved: () => Promise<void> | void;
}) {
  const { toast } = useToast();
  const reading = combinedReading(state);
  const [approvedBody, setApprovedBody] = useState<string | null>(null);
  const [fit, setFit] = useState<InsightFit | null>(readInsightFit(state));
  const [missing, setMissing] = useState<string>(readInsightMissing(state));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchApprovedSummaries()
      .then((rows: ApprovedSummary[]) => {
        if (!cancelled) setApprovedBody(rows.find((r) => r.scope === "combined")?.body ?? null);
      })
      .catch(() => {
        if (!cancelled) setApprovedBody(null); // the template reading stays
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async () => {
    if (fit === null) return;
    setBusy(true);
    try {
      await saveFields(state, MOMENTUM_STAGE_KEY, {
        [INSIGHT_FIT_FIELD]: fit,
        [INSIGHT_MISSING_FIELD]: missing.trim(),
      });
      toast({ title: "Saved", description: `You answered: ${fitLabel(fit)}` });
      await onSaved();
    } catch (e) {
      toast({
        title: "Could not save",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <MomentumInsightView
      reading={reading}
      approvedBody={approvedBody}
      fit={fit}
      missing={missing}
      busy={busy}
      onFit={setFit}
      onMissing={setMissing}
      onSave={save}
    />
  );
}

// Admin view: what the participant answered. Presentational.
export function MomentumInsightAdminNote({ fit, missing }: { fit: InsightFit | null; missing: string }) {
  return (
    <section aria-labelledby="insight-check-admin" className="rounded-lg border bg-card p-4 space-y-2">
      <h2 id="insight-check-admin" className="text-base font-semibold">
        Insight check
      </h2>
      <p className="text-sm">Does this sound like them: {fitLabel(fit)}</p>
      {missing && <p className="text-sm whitespace-pre-line">Missing or not right: {missing}</p>}
    </section>
  );
}
