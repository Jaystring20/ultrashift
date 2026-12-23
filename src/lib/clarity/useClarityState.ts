import { useCallback, useEffect, useState } from "react";
import { ClarityState, loadClarityState } from "@/lib/clarity/store";
import { supabase } from "@/lib/supabase";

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
    // Do not check the session on mount. When the page opens from a sign-in link,
    // Supabase reads the link's token from the URL asynchronously, so an early check
    // finds no user and sends the visitor back to sign-in. Wait for the auth event instead:
    // INITIAL_SESSION fires after the URL has been processed.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === "INITIAL_SESSION" ||
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT"
      ) {
        reload();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [reload]);

  // Answers can change in another tab or device. Reloading when the page comes back into view
  // keeps screens such as the discovery map current without a full page refresh.
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") reload();
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [reload]);

  return { status, state, error, reload };
}
