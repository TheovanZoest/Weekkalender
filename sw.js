// Weekkalender (telefoon) — zorgt dat de pagina ook zonder internet opent.
// Met internet: altijd eerst de nieuwste versie van GitHub ophalen.
// Zonder internet: de opgeslagen versie gebruiken.
const CACHE = 'weekkalender-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);
    if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // GitHub-API niet aanraken
    const key = url.pathname.endsWith('/') ? './' : url.pathname.split('/').pop();
    e.respondWith(
        fetch(e.request, { cache: 'no-cache' }).then(res => {
            if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
            return res;
        }).catch(() => caches.open(CACHE).then(c => c.match(key)).then(r => r || caches.match(e.request, { ignoreSearch: true })))
    );
});
