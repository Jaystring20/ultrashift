import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { diagnosisLine, type DiagnosisResult } from "@/lib/clarity/aiDiagnosis";

export interface AiConnectionViewProps {
  busy: boolean;
  results: DiagnosisResult[] | null;
  error: string | null;
  onRun: () => void;
}

// Presentational: the button and the plain-words result for each test.
export function AiConnectionView({ busy, results, error, onRun }: AiConnectionViewProps) {
  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Test the AI connection</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Sends one short test sentence to the AI service in six ways. It uses no participant answers and shows no keys.
            Use it to find out which setting the service accepts.
          </p>
        </div>
        <Button onClick={onRun} disabled={busy}>
          {busy ? "Testing…" : "Test AI connection"}
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {results && (
          <ol className="space-y-3 list-decimal pl-5">
            {results.map((r) => (
              <li key={r.name} className="text-sm">
                <span className="font-medium">{r.name}</span> <span className="text-muted-foreground">(model: {r.model})</span>: {diagnosisLine(r)}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

// Loads the test results from the function (admin only) and shows them.
export default function AiConnectionTest() {
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<DiagnosisResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke("meaning-summary", {
        body: { action: "diagnose" },
      });
      if (fnErr) throw fnErr;
      setResults((data?.results ?? []) as DiagnosisResult[]);
    } catch (e) {
      setResults(null);
      setError(e instanceof Error ? `The test could not run: ${e.message}` : "The test could not run.");
    } finally {
      setBusy(false);
    }
  };

  return <AiConnectionView busy={busy} results={results} error={error} onRun={run} />;
}
