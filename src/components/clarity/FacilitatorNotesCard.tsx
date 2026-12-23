import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  loadFacilitatorNote,
  saveFacilitatorNote,
  type FacilitatorNote,
  type NoteLoad,
} from "@/lib/clarity/facilitatorNotes";

const schema = z.object({
  agreed: z.string().max(4000),
  nextStep: z.string().max(1000),
  reviewDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use a date"),
});
type Values = z.infer<typeof schema>;

// Private to the facilitator. Shown on the participant's admin page only.
export function FacilitatorNotesCard({ enrolmentId }: { enrolmentId: string }) {
  const [load, setLoad] = useState<NoteLoad | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { agreed: "", nextStep: "", reviewDate: "" },
  });

  useEffect(() => {
    loadFacilitatorNote(enrolmentId)
      .then((result) => {
        setLoad(result);
        if (result.available && result.note) {
          form.reset(toValues(result.note));
          setSaved(result.note.updatedAt);
        }
      })
      .catch(() => setLoad({ available: false, reason: "Could not load notes." }));
    // form is stable from useForm; reload only when the participant changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enrolmentId]);

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      await saveFacilitatorNote(enrolmentId, {
        agreed: values.agreed ?? "",
        nextStep: values.nextStep ?? "",
        reviewDate: values.reviewDate ?? "",
      });
      setSaved(new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the note.");
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div>
          <h2 className="text-xl">Facilitator notes</h2>
          <p className="text-sm text-muted-foreground">
            Private. Only you see these, never the participant. Use them to record what was agreed
            in the one-on-one.
          </p>
        </div>

        {load === null && <p className="text-sm text-muted-foreground">Loading notes…</p>}

        {load && !load.available && (
          <p className="text-sm text-muted-foreground">
            Notes are not set up yet. The database change for facilitator notes has not been applied.
          </p>
        )}

        {load?.available && (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="fn-agreed">What was agreed</Label>
              <Textarea id="fn-agreed" rows={4} {...form.register("agreed")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fn-next">Next step</Label>
              <Textarea id="fn-next" rows={2} {...form.register("nextStep")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fn-review">Review date</Label>
              <Input id="fn-review" type="date" {...form.register("reviewDate")} className="max-w-xs" />
              {form.formState.errors.reviewDate && (
                <p className="text-sm text-destructive">{form.formState.errors.reviewDate.message}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Save notes
              </Button>
              {saved && (
                <span className="text-sm text-muted-foreground">
                  Saved {new Date(saved).toLocaleString("en-NG")}
                </span>
              )}
              {error && <span className="text-sm text-destructive">{error}</span>}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function toValues(note: FacilitatorNote): Values {
  return { agreed: note.agreed, nextStep: note.nextStep, reviewDate: note.reviewDate };
}
