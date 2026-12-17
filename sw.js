
const CACHE_NAME = "jaytracks-offline-v1";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./Expenses.css",
    "./Expenses.js",
    "./manifest.json"
];

// INSTALL AND CACHE FILES
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );

    self.clients.claim();
});

// LOAD FILES OFFLINE
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cachedFile => {

            if (cachedFile) {
                return cachedFile;
            }

            return fetch(event.request).catch(() => {

                if (event.request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return new Response("Offline file unavailable.", {
                    status: 503,
                    statusText: "Offline"
                });
            });
        })
    );
});
