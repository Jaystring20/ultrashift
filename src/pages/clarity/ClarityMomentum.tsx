import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { STAGES } from "@/lib/clarity/stages";
import {
  MOMENTUM_EXERCISES,
  MOMENTUM_STAGE_KEY,
  momentumFieldKey,
} from "@/lib/clarity/momentumWorksheet";
import {
  FieldValue,
  isStageUnlocked,
  latestValue,
  markStageComplete,
  saveFields,
} from "@/lib/clarity/store";
import { useClarityState } from "@/lib/clarity/useClarityState";
import MomentumInsightCheck from "@/components/clarity/MomentumInsightCheck";

const stageKeys = STAGES.map((s) => s.key);

// Clarity to Momentum: the final stage. Five exercises as text fields, saved as you go.
// Answers are optional, so the stage never blocks on a missing answer.
export default function ClarityMomentum() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { status, state, error, reload } = useClarityState();

  const defaults = useMemo(() => {
    const out: Record<string, string> = {};
    if (!state) return out;
    for (const ex of MOMENTUM_EXERCISES) {
      for (const f of ex.fields) {
        const key = momentumFieldKey(ex.id, f.key);
        const v = latestValue(state, MOMENTUM_STAGE_KEY, key);
        out[key] = typeof v === "string" ? v : "";
      }
    }
    return out;
  }, [state]);

  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);
  const current = values ?? defaults;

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
  if (!isStageUnlocked(state, stageKeys, MOMENTUM_STAGE_KEY)) {
    return <Navigate to="/clarity-lab/dashboard" replace />;
  }

  const setField = (key: string, value: string) =>
    setValues({ ...current, [key]: value });

  const save = async (finish: boolean) => {
    setSaving(true);
    try {
      const payload: Record<string, FieldValue> = {};
      for (const [k, v] of Object.entries(current)) payload[k] = v.trim();
      await saveFields(state, MOMENTUM_STAGE_KEY, payload);
      if (finish) {
        await markStageComplete(state, MOMENTUM_STAGE_KEY);
        toast({ title: "Clarity to Momentum saved" });
        navigate("/clarity-lab/dashboard");
      } else {
        toast({ title: "Saved" });
        setValues(null);
        await reload();
      }
    } catch (e) {
      toast({
        title: "Could not save",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>Clarity to Momentum | Ultrashift</title>
      </Helmet>
      <section className="section-padding">
        <div className="container-narrow max-w-3xl space-y-10">
          <header>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Final stage</p>
            <h1 className="text-3xl font-semibold mt-2">Clarity to Momentum</h1>
            <p className="mt-3 text-muted-foreground">
              Clarity is the foundation. Momentum is the outcome. Each exercise ends in an action
              you can measure, with a review date.
            </p>
          </header>

          <MomentumInsightCheck state={state} onSaved={reload} />

          {MOMENTUM_EXERCISES.map((ex) => (
            <div key={ex.id} className="space-y-4">
              <h2 className="text-xl font-semibold">{ex.title}</h2>
              <p className="text-muted-foreground">{ex.intro}</p>
              {ex.fields.map((f) => {
                const key = momentumFieldKey(ex.id, f.key);
                const id = `momentum-${key}`;
                return (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={id}>{f.label}</Label>
                    {f.multiline ? (
                      <Textarea
                        id={id}
                        rows={3}
                        value={current[key] ?? ""}
                        onChange={(e) => setField(key, e.target.value)}
                        maxLength={2000}
                      />
                    ) : (
                      <Input
                        id={id}
                        value={current[key] ?? ""}
                        onChange={(e) => setField(key, e.target.value)}
                        maxLength={2000}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          <div className="flex flex-wrap gap-3">
            <Button variant="outline" disabled={saving} onClick={() => save(false)}>
              Save progress
            </Button>
            <Button disabled={saving} onClick={() => save(true)}>
              Finish Clarity to Momentum
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
