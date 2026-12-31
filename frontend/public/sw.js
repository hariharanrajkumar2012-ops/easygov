const CACHE_NAME = "easygov-shell-v3";
const SCOPE_PATH = new URL(self.registration.scope).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellResponse = await fetch(SCOPE_PATH, { cache: "reload" });
    if (!shellResponse.ok) throw new Error("Unable to cache the EasyGov page.");
    const html = await shellResponse.clone().text();
    await cache.put(SCOPE_PATH, shellResponse);

    const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map(([, path]) => new URL(path, self.registration.scope))
      .filter((url) => url.origin === self.location.origin && url.pathname.startsWith(`${SCOPE_PATH}assets/`));

    await Promise.all(assets.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Unable to cache ${url.pathname}.`);
      await cache.put(url.href, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("easygov-shell-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => (
      await caches.match(SCOPE_PATH) || Response.error()
    )));
    return;
  }

  if (url.pathname.startsWith(`${SCOPE_PATH}assets/`)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
  }
});
