const CACHE_NAME = "sgaf-vs-campo-v5.14.1-r8";
const ASSETS_TO_CACHE = [
  "./campo.html",
  "./tutorial-campo.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./img/logo.png",
  "./img/tutorial_flujo_campo.webp",
  "./img/tutorial_flujo_campo.jpg",
  "./vendor/xlsx.full.min.js"
];

const isCampoOfflineAsset = (pathname) => (
  pathname.endsWith("/campo.html") ||
  pathname === "/campo" ||
  pathname.endsWith("/tutorial-campo.html") ||
  pathname.endsWith("/manifest.json") ||
  pathname.includes("/icons/") ||
  pathname.includes("/vendor/") ||
  pathname.includes("/img/tutorial_flujo_campo") ||
  pathname.endsWith("/img/logo.png")
);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (isCampoOfflineAsset(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request)
            .then((resp) => {
              if (resp && resp.status === 200 && resp.type === "basic") {
                const clone = resp.clone();
                event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)));
              }
              return resp;
            })
            .catch(() => (event.request.mode === "navigate" ? caches.match("./campo.html") : new Response("", { status: 503 })))
        );
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === "basic") {
          const clone = resp.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)));
        }
        return resp;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || (event.request.mode === "navigate" ? caches.match("./campo.html") : undefined) || new Response("", { status: 503, statusText: "Offline" })))
  );
});
