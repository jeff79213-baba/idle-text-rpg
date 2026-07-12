const CACHE_NAME = 'idle-rpg-v1';

const PROGRAM_EXT = /\.(html|js|css)(\?|$)/;
const ASSET_EXT = /\.(png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|mp3|ogg)($|\?)/;

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  if (PROGRAM_EXT.test(url.pathname)) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
  } else if (ASSET_EXT.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then((c) => {
        if (c) return c;
        return fetch(e.request).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((ch) => ch.put(e.request, clone));
          }
          return res;
        });
      })
    );
  } else {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok && (url.origin === location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
  }
});
