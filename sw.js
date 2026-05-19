const CACHE_NAME = "delphy-cache-v22";
const ASSETS = [
  "./",
  "./index.html",
  "./reset.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=mascot-20260508",
  "./assets/delphy-mascot-desktop-side.png",
  "./assets/icons/delphy-icon-192.png",
  "./assets/icons/delphy-icon-512.png",
  "./assets/icons/delphy-current-mascot-20260508-192.png",
  "./assets/icons/delphy-current-mascot-20260508-512.png",
  "./assets/fonts/PretendardVariable.woff2",
  "./src/app.js",
  "./src/data/buildWordBank.js",
  "./src/data/courseUnits.js",
  "./src/data/studyStages.js",
  "./src/data/wordPacks.js",
  "./src/data/wordPacksRound2.js",
  "./src/data/wordPacksRound3.js",
  "./src/data/wordPacksRound4.js",
  "./src/data/wordPacksPriority.js",
  "./src/data/words.js",
  "./src/domain/VocabularyStore.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
