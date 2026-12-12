// Serve everything from the phone's cache so the app opens instantly and offline.
// Each launch also fetches a fresh copy in the background, used from the next launch on.
const CACHE = 'note-reading-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'landmarks.webmanifest', 'icon-l-180.png', 'icon-l-192.png', 'icon-l-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  url.search = '';  // "?landmarks" is the same page, so both links share one cached copy
  const key = url.href;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(key);
    const fresh = fetch(key, { cache: 'no-cache' })
      .then(r => { if (r.ok) cache.put(key, r.clone()); return r; })
      .catch(() => hit);
    if (hit) { e.waitUntil(fresh); return hit; }
    return fresh;
  }));
});
