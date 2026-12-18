
const CACHE_NAME = "jaytracks-offline-v7";

const FILES_TO_CACHE = [
    // EXPENSE TRACKER
    "./Expense.html",
    "./Expenses.css",
    "./Expenses.js",

    // SMOKING TRACKER
    "./Smoking.html",
    "./Smoking.css",
    "./Smoking.js",

    // WORKOUT TRACKER
    "./Workout.html",
    "./Workout.css",
    "./Workout.js",

    // PWA FILES
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// INSTALL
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

// FETCH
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
                    return caches.match("./Expense.html");
                }

                return new Response("Offline file unavailable.", {
                    status: 503
                });
            });
        })
    );
});
