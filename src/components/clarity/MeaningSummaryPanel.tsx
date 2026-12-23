import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CONSENT_TEXT,
  buildSummaryInput,
  fetchApprovedSummaries,
  hasConsent,
  recordConsent,
  requestSummary,
  SCOPE_TITLE,
  withdrawConsent,
  type ApprovedSummary,
  type SummaryScope,
} from "@/lib/clarity/meaningSummary";
import type { ClarityState } from "@/lib/clarity/store";

export interface SummaryViewProps {
  consent: boolean | null; // null while checking
  approved: ApprovedSummary[];
  busy: boolean;
  error: string | null;
  onAgree: () => void;
  onWithdraw: () => void;
}

// Presentational: what the participant sees. No data access here.
export function SummaryView({ consent, approved, busy, error, onAgree, onWithdraw }: SummaryViewProps) {
  return (
    <section aria-labelledby="ai-summary-heading" className="rounded-lg border bg-card p-4 space-y-4">
      <div>
        <h2 id="ai-summary-heading" className="text-base font-semibold">
          AI summary (optional)
        </h2>
        <p className="text-sm text-muted-foreground">
          A personal summary written from your own answers, reviewed by your facilitator before you see it.
        </p>
      </div>

      {consent === null && <p className="text-sm text-muted-foreground">Checking your settings…</p>}

      {consent === false && (
        <div className="space-y-3">
          <p className="text-sm">{CONSENT_TEXT}</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onAgree} disabled={busy}>
              I agree, create my summary
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            If you do not agree, you keep the template reading above. Momentum stays open either way.
          </p>
        </div>
      )}

      {consent === true && approved.length === 0 && (
        <div className="space-y-3">
          <p className="text-sm">
            Your summary is waiting for your facilitator to review. The template reading above stays until then.
          </p>
          <Button variant="outline" onClick={onWithdraw} disabled={busy}>
            Withdraw consent
          </Button>
        </div>
      )}

      {consent === true && approved.length > 0 && (
        <div className="space-y-4">
          {approved.map((s) => (
            <div key={s.scope} className="space-y-1">
              <p className="text-sm font-semibold">{SCOPE_TITLE[s.scope]}</p>
              <p className="text-sm whitespace-pre-line">{s.body}</p>
              <p className="text-xs text-muted-foreground">Approved by your facilitator</p>
            </div>
          ))}
          <Button variant="outline" onClick={onWithdraw} disabled={busy}>
            Withdraw consent and hide this summary
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </section>
  );
}

// Data wrapper for the participant: loads consent and approved text, and records consent.
export default function MeaningSummaryPanel({ state }: { state: ClarityState }) {
  const [consent, setConsent] = useState<boolean | null>(null);
  const [approved, setApproved] = useState<ApprovedSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const c = await hasConsent();
      setConsent(c);
      setApproved(c ? await fetchApprovedSummaries() : []);
    } catch {
      setError("Could not load your summary settings. The template reading is still available.");
      setConsent(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const agree = async () => {
    setBusy(true);
    setError(null);
    try {
      await recordConsent();
      // One request per scope. Each comes back as a draft for review, or as approved text.
      for (const scope of ["self", "situation", "strategy", "combined"] as SummaryScope[]) {
        const input = buildSummaryInput(state, scope);
        if (input) await requestSummary(scope, input);
      }
      await refresh();
    } catch {
      setError("Your summary could not be created. Please try again later.");
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    setBusy(true);
    setError(null);
    try {
      await withdrawConsent();
      await refresh();
    } catch {
      setError("Could not withdraw consent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SummaryView
      consent={consent}
      approved={approved}
      busy={busy}
      error={error}
      onAgree={agree}
      onWithdraw={withdraw}
    />
  );
}
