/* LUKI DIGITAL VISION PWA */
const CACHE_NAME = "luki-digital-vision-pwa-v3";
const CORE_ASSETS = ["/", "/offline.html", "/assets/web3-vision-icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => (key.startsWith("web3-vision-pwa-") || key.startsWith("luki-digital-vision-pwa-")) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Jangan menyimpan halaman admin atau request berotorisasi.
  if (/\/admin(?:-certificate)?\.html$/i.test(url.pathname)) return;
  if (request.headers.has("authorization")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        return (await cache.match(request)) ||
          (await cache.match("/")) ||
          (await cache.match("/offline.html"));
      }
    })());
    return;
  }

  // Hanya cache aset statis dari domain LUKI DIGITAL VISION.
  if (/\.(css|js|png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);

      const network = fetch(request).then((response) => {
        if (response && response.ok && response.type === "basic") {
          cache.put(request, response.clone());
        }
        return response;
      }).catch(() => cached);

      return cached || network;
    })());
  }
});
