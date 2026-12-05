const CACHE = "studyarena-v19";
const ROOT = new URL("./", self.location);
function asset(path) {
  return new URL(path, ROOT).href;
}
const ASSETS = [
  asset("./"),
  asset("index.html"),
  asset("manifest.webmanifest"),
  asset("css/app.css"),
  asset("js/cards.js"),
  asset("js/stats.js"),
  asset("js/questions.js"),
  asset("js/engine.js"),
  asset("js/sprites.js"),
  asset("js/render.js"),
  asset("js/audio.js"),
  asset("js/app.js"),
  asset("fonts/lilita.ttf"),
  asset("fonts/source-sans-400.ttf"),
  asset("fonts/source-sans-600.ttf"),
  asset("fonts/source-sans-700.ttf"),
  asset("icons/favicon-32.png"),
  asset("icons/icon-192.png"),
  asset("icons/icon-512.png"),
  asset("icons/icon-maskable-512.png"),
  asset("icons/apple-touch-icon.png")
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request, { cache: "no-store" }).then(function (res) {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(event.request).then(function (hit) {
        return hit || caches.match(asset("index.html"));
      });
    })
  );
});
