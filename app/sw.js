// Offline copy of the game. It only ever handles the game's own files:
// requests to anywhere else are left alone (and the game makes none).
// Online: fetch the latest file and refresh the copy. Offline, or no answer
// within 3 seconds (weak signal): use the copy.
// "./" is the game's page (index.html). Cloudflare Pages redirects
// /index.html to /, and Safari won't show a redirected copy offline, so the
// page is only ever kept as "./" and redirects are never kept.
const CACHE = "virtual-pet-game-v3";
const FILES = [
  "./",
  "./styles.css",
  "./app.js",
  "./pets.js",
  "./puppy.js",
  "./save.js",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./img/cavalier-v1.webp",
  "./img/cavalier-tricolour-v1.webp",
  "./img/cavalier-black-tan-v1.webp",
  "./img/labrador-v1.webp",
  "./img/labrador-chocolate-v1.webp",
  "./img/labrador-black-v1.webp",
  "./img/husky-v1.webp",
  "./img/husky-black-white-v1.webp",
  "./img/husky-red-v1.webp",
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

// Wait this long for the network before using the copy on the phone.
const NETWORK_WAIT_MS = 3000;

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("slow network")), ms);
    promise.then(
      (res) => { clearTimeout(timer); resolve(res); },
      (err) => { clearTimeout(timer); reject(err); }
    );
  });
}

// Use the copy on the phone. If there is no copy of this file, keep waiting
// for the network (it may still answer); only give up if that fails too.
function fromCopy(req, network) {
  return caches.match(req, { ignoreSearch: true }).then((hit) =>
    hit || (req.mode === "navigate" ? caches.match("./") : undefined)
  ).then((hit) => hit || network.catch(() => Response.error()));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  const network = fetch(req);
  // Refresh the copy when the latest file arrives, even if it comes after
  // the timeout. waitUntil keeps the worker alive until the copy is saved.
  // Order matters: res.clone() must run before the page reads the answer,
  // and it does, because this handler is attached to `network` before
  // respondWith's. Keep it first if this code is moved. (The tests' pretend
  // answers can't catch a clone made too late, so this note has to.)
  event.waitUntil(
    network.then((res) => {
      if (!res.ok || res.redirected) return;
      const copy = res.clone();
      return caches.open(CACHE).then((c) => c.put(req, copy));
    }).catch(() => {})
  );
  // Use the network if it answers within 3 seconds, otherwise the copy.
  event.respondWith(withTimeout(network, NETWORK_WAIT_MS).catch(() => fromCopy(req, network)));
});
