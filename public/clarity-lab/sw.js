// Clarity Lab service worker. Scope is /clarity-lab/ only (see the file's location),
// so it does not control the rest of the site.
//
// Strategy:
// - Pages: network first, so a deploy is picked up whenever the phone is online.
//   The last good page is kept for when there is no signal.
// - Hashed build files under /assets/: cache first. Their names change on each build,
//   so they cannot go stale.
// - Everything else, including Supabase requests, is left to the network.
//
// Updates: the page registers this file with ?v=<build id>, so each deploy is a new
// worker with its own cache name. The new worker waits (no skipWaiting on install).
// The page shows a banner and sends SKIP_WAITING only when a participant taps it.

const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const CACHE = "clarity-shell-" + VERSION;
const FALLBACK_PAGE = "/clarity-lab/dashboard";

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("clarity-shell-") && n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request));
  }
});

async function networkFirstPage(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request.url, response.clone());
    return response;
  } catch {
    const cached = (await cache.match(request.url)) || (await cache.match(FALLBACK_PAGE));
    if (cached) return cached;
    return new Response("You are offline. Reconnect to open Clarity Lab.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}
