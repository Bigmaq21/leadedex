// CACHE_NAME is re-stamped automatically on every `firebase deploy`
// (see scripts/stamp-sw-version.js). Any change to this file makes phones
// download the new version and show the "New version available" banner.
const CACHE_NAME = 'gitex-leadedex-20261208T141002';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  // Download the whole new version up front. We do NOT call skipWaiting() here:
  // the new version waits until the user taps "Refresh" in the update banner.
  // (On a first-ever install there is no old version, so it activates immediately.)
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
});

// The page sends this when the user taps "Refresh" in the update banner
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function putInCache(request, response) {
  if (response && response.status === 200 && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never touch Gemini API calls or non-GET requests
  if (
    request.method !== 'GET' ||
    url.hostname === 'generativelanguage.googleapis.com'
  ) {
    return;
  }

  // Only handle same-origin app shell requests
  if (url.origin !== self.location.origin) {
    return;
  }

  // Page navigations: serve the cached shell of THIS version, so the HTML always
  // matches the cached CSS/JS. New versions arrive via the update banner.
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then(
        (cached) => cached || fetch(request).then((response) => putInCache(request, response))
      )
    );
    return;
  }

  // Static assets: cache-first, fall back to network (and cache the result)
  event.respondWith(
    caches.match(request).then(
      (cached) => cached || fetch(request).then((response) => putInCache(request, response))
    )
  );
});
