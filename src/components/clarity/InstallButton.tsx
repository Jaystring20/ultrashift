import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { listenForInstall, promptInstall } from "@/lib/clarity/pwa";

// Shown only when the browser has offered an install (Android Chrome). iPhone users add
// the app from the Share menu instead, so the dashboard shows a short hint for them.
export function InstallButton() {
  const [available, setAvailable] = useState(false);

  useEffect(() => listenForInstall(setAvailable), []);

  if (!available) return null;
  return (
    <Button size="sm" variant="outline" className="min-h-[44px]" onClick={() => promptInstall()}>
      Add Clarity Lab to your home screen
    </Button>
  );
}
