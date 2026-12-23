import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { applyUpdate, subscribeUpdate } from "@/lib/clarity/pwa";

// Shown at the top of the screen when a new version of Clarity Lab has been downloaded.
// It reloads only when tapped, so nothing is lost while someone is reading or typing.
export function UpdateBanner() {
  const [ready, setReady] = useState(false);

  useEffect(() => subscribeUpdate(setReady), []);

  if (!ready) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-0 z-[100] border-b border-primary/30 bg-primary text-primary-foreground shadow-lg"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          <span className="font-semibold">New version ready.</span> Refresh to get the latest Clarity Lab.
          Anything you have typed but not saved will be lost.
        </p>
        <Button
          variant="secondary"
          className="min-h-[44px] w-full shrink-0 font-semibold sm:w-auto"
          onClick={() => applyUpdate()}
        >
          Refresh now
        </Button>
      </div>
    </div>
  );
}
