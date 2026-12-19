// Offline copy of the game. It only ever handles the game's own files:
// requests to anywhere else are left alone (and the game makes none).
// Online: fetch the latest file and refresh the copy. Offline: use the copy.
// "./" is the game's page (index.html). Cloudflare Pages redirects
// /index.html to /, and Safari won't show a redirected copy offline, so the
// page is only ever kept as "./" and redirects are never kept.
const CACHE = "virtual-pet-game-v2";
const FILES = [
  "./",
  "./styles.css",
  "./app.js",
  "./puppy.js",
  "./save.js",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) =>
          hit || (req.mode === "navigate" ? caches.match("./") : Response.error())
        )
      )
  );
});
