// Henry's Plan — service worker.
// Caches the app files so it opens and works with no internet.
// When you change index.html, bump VERSION (v1 → v2) so phones pick up the new copy.
const VERSION = "henrys-plan-v15";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache:"reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;  // never touch the Sheets sync

  if (req.mode === "navigate") {
    // Page: try the network (for updates), but fall back to the cached copy fast if offline.
    e.respondWith(
      Promise.race([
        fetch(req, { cache:"no-store" }).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return res; }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000)),
      ]).catch(() => caches.match("./index.html").then(r => r || caches.match("./")))
    );
    return;
  }
  // Other files: cache first, then network.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
    }))
  );
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(list => {
    for (const c of list) if ("focus" in c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
