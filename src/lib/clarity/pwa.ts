// Registers the Clarity Lab service worker. Its scope is /clarity-lab/ only.

export const CLARITY_SCOPE = "/clarity-lab/";

// Stamped in at build time (see vite.config.ts). A new build means a new worker URL,
// which makes the browser install a new worker that waits for the banner.
const BUILD_ID: string = import.meta.env.VITE_BUILD_ID ?? "dev";

let waitingWorker: ServiceWorker | null = null;
const updateListeners = new Set<(ready: boolean) => void>();
let reloadQueued = false;

function setWaiting(worker: ServiceWorker | null): void {
  waitingWorker = worker;
  updateListeners.forEach((l) => l(worker !== null));
}

export function registerClarityWorker(): void {
  if (!("serviceWorker" in navigator)) return;
  if (!window.location.pathname.startsWith(CLARITY_SCOPE)) return;
  navigator.serviceWorker
    .register(`/clarity-lab/sw.js?v=${encodeURIComponent(BUILD_ID)}`, { scope: CLARITY_SCOPE })
    .then((reg) => {
      // Only a page that already has a worker in control needs the "new version" banner.
      // A first visit has no controller, so the new worker just takes over quietly.
      const hasController = navigator.serviceWorker.controller !== null;
      if (reg.waiting && hasController) setWaiting(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener("statechange", () => {
          if (next.state === "installed" && navigator.serviceWorker.controller) setWaiting(next);
        });
      });
    })
    .catch(() => {
      // The app works without the worker; it just won't open offline.
    });
}

// Called only when the participant taps "Refresh now". Reloads once the new worker is in control.
export function applyUpdate(): void {
  if (!waitingWorker) return;
  if (!reloadQueued) {
    reloadQueued = true;
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload());
  }
  waitingWorker.postMessage({ type: "SKIP_WAITING" });
}

export function subscribeUpdate(listener: (ready: boolean) => void): () => void {
  updateListeners.add(listener);
  listener(waitingWorker !== null);
  return () => updateListeners.delete(listener);
}

// Android Chrome offers install through this event. Keep the event so a button can use it.
type InstallEvent = Event & { prompt: () => Promise<unknown> };
let deferredInstall: InstallEvent | null = null;
const installListeners = new Set<(available: boolean) => void>();

export function listenForInstall(listener: (available: boolean) => void): () => void {
  installListeners.add(listener);
  listener(deferredInstall !== null);
  return () => installListeners.delete(listener);
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstall = event as InstallEvent;
    installListeners.forEach((l) => l(true));
  });
  window.addEventListener("appinstalled", () => {
    deferredInstall = null;
    installListeners.forEach((l) => l(false));
  });
}

export async function promptInstall(): Promise<void> {
  if (!deferredInstall) return;
  await deferredInstall.prompt();
  deferredInstall = null;
  installListeners.forEach((l) => l(false));
}
