import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerClarityWorker } from "@/lib/clarity/pwa";

registerClarityWorker();

// Clean up any previously-registered service workers so returning visitors
// always load the latest build instead of a stale cached shell. The Clarity Lab
// worker (scope /clarity-lab/) is the one exception; it manages its own cache.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => regs.forEach((r) => {
      if (!r.scope.endsWith("/clarity-lab/")) r.unregister();
    }))
    .catch(() => {});
  if (window.caches) {
    caches
      .keys()
      .then((keys) => keys.forEach((k) => {
        if (!k.startsWith("clarity-shell-")) caches.delete(k);
      }))
      .catch(() => {});
  }
}

createRoot(document.getElementById("root")!).render(<App />);
