self.addEventListener("install", (e) => {
    e.waitUntil(
        caches.open("ai-chat-cache").then((cache) => {
            return cache.addAll([
                "/",
                "/stylesheets/style.css",
                "/javascripts/chat.js",
                "/manifest.json"
            ]);
        })
    );
});

self.addEventListener("fetch", (e) => {
    e.respondWith(
        caches.match(e.request).then((response) => {
            return response || fetch(e.request);
        })
    );
});
