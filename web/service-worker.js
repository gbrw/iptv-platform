const STATIC_CACHE = 'rmtv-static-v1';
const STATIC_ASSETS = ['/web/index.html', '/web/app.js', '/web/manifest.webmanifest'];

function isStreamingRequest(request) {
  const url = new URL(request.url);
  const pathname = url.pathname.toLowerCase();
  if (request.headers.has('range')) return true;
  if (pathname.endsWith('.m3u8') || pathname.endsWith('.ts') || pathname.endsWith('.mpd') || pathname.endsWith('.m4s')) {
    return true;
  }
  return url.searchParams.has('stream') || pathname.includes('/playback/');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== STATIC_CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || isStreamingRequest(request)) {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && request.url.startsWith(self.location.origin)) {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    }),
  );
});
