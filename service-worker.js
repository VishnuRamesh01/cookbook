// Makes the app work offline: all app files are kept on the phone.
// IMPORTANT: change CACHE_VERSION whenever any app file changes, so phones
// pick up the new version. (Recipes are stored separately and are never touched.)

const CACHE_VERSION = 'cookbook-v1.0.0';

const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './ui-text.js',
  './css/app.css',
  './js/app.js',
  './js/db.js',
  './js/ui.js',
  './js/photos.js',
  './js/search.js',
  './js/zip.js',
  './js/backup.js',
  './js/screens/home.js',
  './js/screens/recipe-view.js',
  './js/screens/recipe-edit.js',
  './js/screens/more.js',
  './vendor/dexie.min.mjs',
  './fonts/noto-sans-kannada-kannada-400-normal.woff2',
  './fonts/noto-sans-kannada-kannada-700-normal.woff2',
  './fonts/noto-serif-kannada-kannada-700-normal.woff2',
  './fonts/noto-sans-latin-400-normal.woff2',
  './fonts/noto-sans-latin-700-normal.woff2',
  './fonts/noto-serif-latin-700-normal.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Always answer from the phone's copy first, so the app opens instantly
// and works with no internet at all.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('./index.html');
      return fetch(req);
    }),
  );
});
