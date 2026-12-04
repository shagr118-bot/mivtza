// Network first for the app page (so updates arrive), cached copy when offline. The data API is never cached.
const C = "mivtza-v3";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(["/", "/manifest.webmanifest", "/icon-192.png"]))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.pathname.startsWith("/api/") || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(C).then((c) => c.put(u.pathname === "/" ? "/" : e.request, cp)); return r; })
    .catch(() => caches.match(u.pathname === "/" ? "/" : e.request)));
});
