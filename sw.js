const CACHE_NAME = "awi-app-shell-v14";
const SUPABASE_LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
const APP_SHELL = [
  SUPABASE_LIB,
  "./",
  "./index.html",
  "./style.css?v=20261228-6",
  "./app.js",
  "./config.js",
  "./manifest.webmanifest",
  "./pwa.js",
  "./i18n.js",
  "./chat.js",
  "./favicon-48.png",
  "./awi-icon-192.png",
  "./awi-icon-512.png",
  "./awi-maskable-192.png",
  "./awi-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("awi-app-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Do not intercept Supabase, CDN, or other cross-origin traffic.
  if (request.method !== "GET" || (url.origin !== self.location.origin && request.url !== SUPABASE_LIB)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok && !url.pathname.endsWith("privacy.html")) await cache.put("./index.html", response.clone());
        return response;
      } catch (error) {
        return (await cache.match("./index.html")) ||
          (await cache.match("./")) ||
          Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      return (await cache.match(request)) || Response.error();
    }
  })());
});
