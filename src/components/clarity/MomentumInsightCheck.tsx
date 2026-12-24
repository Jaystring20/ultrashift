import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchApprovedSummaries, type ApprovedSummary } from "@/lib/clarity/meaningSummary";
import {
  CHANGE_LINKS,
  combinedReading,
  fitLabel,
  MAP_LINK,
  type InsightFit,
} from "@/lib/clarity/momentumInsight";
import type { ClarityState } from "@/lib/clarity/store";

// The combined reading, collapsed above the Momentum steps. Shows the facilitator-approved
// summary when there is one, and the template reading otherwise.
export function MomentumReadingPanel({ state }: { state: ClarityState }) {
  const reading = combinedReading(state);
  const [approvedBody, setApprovedBody] = useState<string | null>(null);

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

  if (!reading) return null;

  return (
    <details className="rounded-lg border bg-card p-4 text-sm">
      <summary className="cursor-pointer font-medium">Your combined insight</summary>
      <div className="mt-3 space-y-3">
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
            {reading.gap && <p className="text-muted-foreground">{reading.gap}</p>}
          </>
        )}
        <div className="flex flex-wrap gap-4">
          <Link to={MAP_LINK} className="text-primary underline">
            See the full discovery map
          </Link>
          {CHANGE_LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="text-muted-foreground underline">
              Change {l.label}
            </Link>
          ))}
        </div>
      </div>
    </details>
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
