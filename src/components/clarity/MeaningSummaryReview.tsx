import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  SCOPE_TITLE,
  listDraftsFor,
  reviewSummary,
  type SummaryDraft,
} from "@/lib/clarity/meaningSummary";


export interface ReviewViewProps {
  drafts: SummaryDraft[];
  editingId: string | null;
  editText: string;
  busy: boolean;
  error: string | null;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onStartEdit: (draft: SummaryDraft) => void;
  onChangeEdit: (text: string) => void;
  onSaveEdit: (id: string) => void;
  onCancelEdit: () => void;
}

const STATUS_LABEL: Record<SummaryDraft["status"], string> = {
  draft: "Waiting for review",
  approved: "Approved",
  rejected: "Rejected",
};

// Presentational: the facilitator's review list for one participant. No data access here.
export function ReviewView(props: ReviewViewProps) {
  const { drafts, editingId, editText, busy, error } = props;
  return (
    <section aria-labelledby="summary-review-heading" className="rounded-lg border bg-card p-4 space-y-4">
      <div>
        <h2 id="summary-review-heading" className="text-base font-semibold">
          AI summary review
        </h2>
        <p className="text-sm text-muted-foreground">
          Approve, edit or reject each draft. The participant sees only approved text, and the template reading stays until then.
        </p>
      </div>

      {drafts.length === 0 && <p className="text-sm text-muted-foreground">No summaries yet for this participant.</p>}

      {drafts.map((d) => (
        <div key={d.id} className="space-y-2 border-t pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              {SCOPE_TITLE[d.scope]} · version {d.version}
            </p>
            <span className="text-xs text-muted-foreground">{STATUS_LABEL[d.status]}</span>
          </div>

          {editingId === d.id ? (
            <div className="space-y-2">
              <Textarea rows={5} value={editText} onChange={(e) => props.onChangeEdit(e.target.value)} maxLength={2000} />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => props.onSaveEdit(d.id)} disabled={busy}>
                  Save and approve
                </Button>
                <Button size="sm" variant="outline" onClick={props.onCancelEdit} disabled={busy}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm whitespace-pre-line">{d.body}</p>
          )}

          {d.status === "draft" && editingId !== d.id && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => props.onApprove(d.id)} disabled={busy}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={() => props.onStartEdit(d)} disabled={busy}>
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => props.onReject(d.id)} disabled={busy}>
                Reject
              </Button>
            </div>
          )}
        </div>
      ))}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </section>
  );
}

// Data wrapper for the admin: loads drafts for one participant and reviews them.
export default function MeaningSummaryReview({ participantId }: { participantId: string }) {
  const [drafts, setDrafts] = useState<SummaryDraft[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setDrafts(await listDraftsFor(participantId));
    } catch {
      setError("Could not load summaries.");
    }
  };

  useEffect(() => {
    let active = true;
    listDraftsFor(participantId)
      .then((rows) => active && setDrafts(rows))
      .catch(() => active && setError("Could not load summaries."));
    return () => {
      active = false;
    };
  }, [participantId]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await refresh();
    } catch {
      setError("That change did not save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ReviewView
      drafts={drafts}
      editingId={editingId}
      editText={editText}
      busy={busy}
      error={error}
      onApprove={(id) => run(() => reviewSummary(id, "approve"))}
      onReject={(id) => run(() => reviewSummary(id, "reject"))}
      onStartEdit={(d) => {
        setEditingId(d.id);
        setEditText(d.body);
      }}
      onChangeEdit={setEditText}
      onSaveEdit={(id) =>
        run(async () => {
          await reviewSummary(id, "edit", editText);
          setEditingId(null);
        })
      }
      onCancelEdit={() => setEditingId(null)}
    />
  );
}
