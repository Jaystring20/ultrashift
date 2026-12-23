import { useMemo } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { STAGES, StageDef, findStage, stageIndex } from "@/lib/clarity/stages";
import {
  FieldValue,
  isStageUnlocked,
  latestValue,
  markStageComplete,
  saveFields,
} from "@/lib/clarity/store";
import { useClarityState } from "@/lib/clarity/useClarityState";

const stageKeys = STAGES.map((s) => s.key);

// Build a zod schema from the stage's field definitions.
function buildSchema(stage: StageDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of stage.fields) {
    if (f.kind === "checkbox") {
      shape[f.key] = f.required
        ? z.boolean().refine((v) => v === true, "Please confirm to continue")
        : z.boolean();
    } else {
      const base = z.string().trim().max(2000, "Keep it under 2000 characters");
      shape[f.key] = f.required
        ? base.min(1, "This one is needed before you continue")
        : base;
    }
  }
  return z.object(shape);
}

export default function ClarityStage() {
  const { stage: stageParam } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { status, state, error, reload } = useClarityState();

  const stage = findStage(stageParam);
  const schema = useMemo(
    () => (stage ? buildSchema(stage) : z.object({})),
    [stage],
  );

  const defaults = useMemo(() => {
    if (!stage || !state) return {};
    const out: Record<string, FieldValue> = {};
    for (const f of stage.fields) {
      const v = latestValue(state, stage.key, f.key);
      out[f.key] = v ?? (f.kind === "checkbox" ? false : "");
    }
    return out;
  }, [stage, state]);

  const form = useForm<Record<string, FieldValue>>({
    resolver: zodResolver(schema),
    values: defaults as Record<string, FieldValue>,
  });

  if (status === "loading") return null;
  if (status === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;
  if (status === "error" || !state) {
    return (
      <Layout>
        <section className="section-padding">
          <div className="container-narrow max-w-3xl">
            <p className="text-destructive">{error ?? "Could not load this stage."}</p>
            <Button variant="link" className="px-0" onClick={reload}>
              Try again
            </Button>
          </div>
        </section>
      </Layout>
    );
  }
  if (!stage) return <Navigate to="/clarity-lab/dashboard" replace />;
  if (!state.cohortId) return <Navigate to="/clarity-lab/dashboard" replace />;

  if (!isStageUnlocked(state, stageKeys, stage.key)) {
    return <Navigate to="/clarity-lab/dashboard" replace />;
  }

  const idx = stageIndex(stage.key);
  const nextKey = stageKeys[idx + 1];
  const savedAt = state.completed[stage.key];

  const onSubmit = async (values: Record<string, FieldValue>) => {
    // Keep optional fields as empty strings, not undefined.
    const cleaned: Record<string, FieldValue> = {};
    for (const f of stage.fields) {
      const v = values[f.key];
      cleaned[f.key] = f.kind === "checkbox" ? Boolean(v) : String(v ?? "").trim();
    }
    try {
      await saveFields(state, stage.key, cleaned);
      await markStageComplete(state, stage.key);
    } catch (e) {
      toast({
        title: "Not saved",
        description:
          e instanceof Error
            ? e.message
            : "Something went wrong. Your answers are still in the form, so try again.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Saved",
      description: nextKey
        ? "Next stage is now open."
        : "You have completed every stage so far.",
    });
    navigate(
      nextKey ? `/clarity-lab/dashboard/${nextKey}` : "/clarity-lab/dashboard",
    );
  };

  return (
    <Layout>
      <Helmet>
        <title>{`${stage.title} | Clarity Lab`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-3xl">
          <Link
            to="/clarity-lab/dashboard"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to dashboard
          </Link>

          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">
            {stage.kicker} · {stage.slides}
          </p>
          <h1 className="mb-4">{stage.title}</h1>
          <div className="mb-8">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
              <span>
                Step {idx + 1} of {STAGES.length}
              </span>
              <span>About {stage.minutes} minutes</span>
            </div>
            <div className="flex gap-2" aria-hidden="true">
              {STAGES.map((st, i) => (
                <div
                  key={st.key}
                  className={`h-2 flex-1 rounded-full ${
                    i < idx || state.completed[st.key]
                      ? "bg-brand-green"
                      : i === idx
                        ? "bg-brand-blue"
                        : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {stage.key === "personality" && (
            <p className="mb-6">
              <Link
                to="/clarity-lab/dashboard/personality/assessment"
                className="font-medium underline underline-offset-4 hover:text-primary"
              >
                Try the guided version (about 10 minutes)
              </Link>
            </p>
          )}

          {stage.key === "snapshot" && (
            <p className="mb-6">
              <Link
                to="/clarity-lab/dashboard/snapshot/assessment"
                className="font-medium underline underline-offset-4 hover:text-primary"
              >
                Try the guided version (about 10 minutes)
              </Link>
            </p>
          )}

          {stage.key === "frame" && (
            <p className="mb-6">
              <Link
                to="/clarity-lab/dashboard/frame/assessment"
                className="font-medium underline underline-offset-4 hover:text-primary"
              >
                Try the guided version (about 10 minutes)
              </Link>
            </p>
          )}
          <p className="text-lg mb-2">{stage.encouragement}</p>
          <p className="text-muted-foreground mb-8">{stage.intro}</p>

          <Card>
            <CardContent className="p-6">
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
                noValidate
              >
                {stage.fields.map((f) => {
                  const error = form.formState.errors[f.key]?.message as
                    | string
                    | undefined;
                  const id = `${stage.key}-${f.key}`;

                  if (f.kind === "checkbox") {
                    return (
                      <div key={f.key} className="flex items-start gap-3">
                        <Checkbox
                          id={id}
                          checked={Boolean(form.watch(f.key))}
                          onCheckedChange={(c) =>
                            form.setValue(f.key, c === true, { shouldValidate: true })
                          }
                        />
                        <div>
                          <Label htmlFor={id} className="leading-relaxed">
                            {f.label}
                          </Label>
                          {error && (
                            <p className="text-sm text-destructive mt-1">{error}</p>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={f.key} className="space-y-2">
                      <Label htmlFor={id}>
                        {f.label}
                        {!f.required && (
                          <span className="text-muted-foreground font-normal">
                            {" "}
                            (optional)
                          </span>
                        )}
                      </Label>
                      {f.help && (
                        <p className="text-sm text-muted-foreground">{f.help}</p>
                      )}
                      {f.kind === "textarea" ? (
                        <Textarea id={id} rows={4} {...form.register(f.key)} />
                      ) : (
                        <Input id={id} {...form.register(f.key)} />
                      )}
                      {error && <p className="text-sm text-destructive">{error}</p>}
                    </div>
                  );
                })}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    {savedAt
                      ? `Completed ${new Date(savedAt).toLocaleString()}. Saving again adds a new version.`
                      : "Saving keeps your words. The next step opens as soon as you save."}
                  </p>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {nextKey ? "Save and go to the next step" : "Save and finish"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-muted-foreground italic mt-10">
            {stage.closing}
          </p>
        </div>
      </section>
    </Layout>
  );
}
