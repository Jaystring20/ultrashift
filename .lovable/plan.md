# Why people still see "2026 Coaching" after refresh

The code is correct — `/clarity-lab` is live, nav points to it, `/2026-coaching` redirects to it. The blocker is **client-side caching on returning visitors' browsers**, not your codebase. Two likely causes:

1. A service worker registered on a previous visit is serving the old cached HTML shell on every refresh. (Your project memory lists the site as "PWA-ready", and even though there's no SW in the code today, any previously-shipped one stays installed on devices until something actively removes it.)
2. Standard browser HTTP cache on `index.html`.

A normal Cmd/Ctrl+R won't fix #1 — only a hard reload or DevTools "Unregister" will. So we need to push a fix from our side that cleans up automatically for every visitor on their next load.

# Plan

Two small, safe additions. No design or content changes.

## 1. Add a kill-switch service worker

Create `public/sw.js` and `public/service-worker.js` (both common paths, so we cover whatever path was used historically). Each is a tiny worker that, on activation:

- Claims all open clients
- Deletes every cache entry it owns
- Force-navigates each client to a cache-busted URL
- Unregisters itself

After this runs once, the device has a clean slate and loads the live site normally on every future visit.

## 2. Add an unregister guard in `src/main.tsx`

Before the React app mounts, run a small snippet that calls `navigator.serviceWorker.getRegistrations()` and unregisters any it finds. This is the belt-and-braces backup for visitors whose old SW was registered at a path we don't ship a kill-switch for. It runs in both preview and production — safe because we are intentionally not using a service worker.

## 3. (Optional) Tiny version bump comment in `index.html`

Add an HTML comment with a version marker so the proxy revalidation has a visible diff. Pure safety, no functional effect.

# What this does NOT change

- No UI, copy, routing, or styling changes.
- No new dependencies. No `vite-plugin-pwa`.
- Does not introduce a service worker — it removes any old one and stays SW-free.

# Technical detail

`public/sw.js` (and a duplicate at `public/service-worker.js`):

```js
self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  await self.clients.claim();
  const names = await caches.keys();
  await Promise.all(names.map((n) => caches.delete(n)));
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  await Promise.all(clients.map((c) => {
    const url = new URL(c.url);
    url.searchParams.set("sw-cleanup", Date.now().toString());
    return c.navigate(url.toString());
  }));
  await self.registration.unregister();
})()));
```

`src/main.tsx` guard (added before `createRoot`):

```ts
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  }).catch(() => {});
}
```

# After deploy — what to tell viewers

Most visitors will be fixed automatically on their next refresh. Anyone still stuck after that can do one hard reload (Cmd+Shift+R on Mac, Ctrl+F5 on Windows) and they're done.
