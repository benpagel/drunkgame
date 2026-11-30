/* Offline-Speicher: alle Dateien werden beim ersten Besuch gecacht.
   Bei Änderungen an der Seite VERSION hochzählen. */
const VERSION = 'drunkgame-v1';
const FILES = [
    './',
    './bombe.html',
    './busfahrer.html',
    './eher.html',
    './eigene.html',
    './index.html',
    './koenig.html',
    './maexchen.html',
    './nie.html',
    './paranoia.html',
    './party.html',
    './reaktion.html',
    './roulette.html',
    './stats.html',
    './stirn.html',
    './wop.html',
    './shared.css',
    './shared.js',
    './content.js',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png',
    './icon-maskable.png',
    './apple-touch-icon.png',
    './favicon.png'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

// Erst Netz (damit Updates sofort ankommen), bei Offline aus dem Cache
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(
        fetch(e.request)
            .then(res => {
                if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
                return res;
            })
            .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
});
