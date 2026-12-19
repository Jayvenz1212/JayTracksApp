
const CACHE_NAME = "jaytracks-offline-v9";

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

    // MACRO TRACKER
    "./Macro.html",
    "./Macro.css",
    "./Macro.js",

    // SHARED TRACKER CONNECTION
    "./JayTracksSync.js",

    // PWA FILES
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// INSTALL
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            const results = await Promise.allSettled(
                FILES_TO_CACHE.map(file => cache.add(file))
            );

            const failed = results
                .map((result, index) => ({
                    result,
                    file: FILES_TO_CACHE[index]
                }))
                .filter(item => item.result.status === "rejected");

            if (failed.length) {
                console.error(
                    "Some files could not be cached:",
                    failed.map(item => item.file)
                );
            }
        })
    );

    self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
    event.waitUntil(
        Promise.all([
            caches.keys().then(keys => {
                return Promise.all(
                    keys
                        .filter(key => key !== CACHE_NAME)
                        .map(key => caches.delete(key))
                );
            }),
            self.clients.claim()
        ])
    );
});

// FETCH
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cachedFile => {
            if (cachedFile) {
                return cachedFile;
            }

            return fetch(event.request).then(response => {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            }).catch(() => {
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
