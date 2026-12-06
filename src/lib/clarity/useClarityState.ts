import { useCallback, useEffect, useState } from "react";
import { ClarityState, loadClarityState } from "@/lib/clarity/store";

export type ClarityStatus = "loading" | "signed-out" | "ready" | "error";

export function useClarityState() {
  const [status, setStatus] = useState<ClarityStatus>("loading");
  const [state, setState] = useState<ClarityState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const next = await loadClarityState();
      if (!next) {
        setState(null);
        setStatus("signed-out");
      } else {
        setState(next);
        setStatus("ready");
      }
      setError(null);
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Something went wrong loading your entries.");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { status, state, error, reload };
}
