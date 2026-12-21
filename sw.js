
const CACHE_NAME = "jaytracks-offline-v10";

const FILES_TO_CACHE = [
    "./Expense.html",
    "./Expenses.css",
    "./Expenses.js",
    "./Smoking.html",
    "./Smoking.css",
    "./Smoking.js",
    "./Workout.html",
    "./Workout.css",
    "./Workout.js",
    "./Macro.html",
    "./Macro.css",
    "./Macro.js",
    "./JayTracksSync.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache =>
            cache.addAll(FILES_TO_CACHE)
        )
    );

    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            })
            .catch(async () => {
                const cached = await caches.match(event.request);

                if (cached) return cached;

                if (event.request.mode === "navigate") {
                    return caches.match("./Expense.html");
                }

                return new Response("Offline file unavailable.", {
                    status: 503
                });
            })
    );
});
