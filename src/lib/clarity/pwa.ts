// Registers the Clarity Lab service worker. Its scope is /clarity-lab/ only.

export const CLARITY_SCOPE = "/clarity-lab/";

export function registerClarityWorker(): void {
  if (!("serviceWorker" in navigator)) return;
  if (!window.location.pathname.startsWith(CLARITY_SCOPE)) return;
  navigator.serviceWorker
    .register("/clarity-lab/sw.js", { scope: CLARITY_SCOPE })
    .catch(() => {
      // The app works without the worker; it just won't open offline.
    });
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
