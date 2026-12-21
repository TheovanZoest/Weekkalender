// Weekkalender (telefoon) — zorgt dat de pagina ook zonder internet opent.
// Eerst de opgeslagen versie tonen, op de achtergrond een nieuwere ophalen.
const CACHE = 'weekkalender-v1';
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
    e.respondWith(caches.open(CACHE).then(async cache => {
        const key = url.pathname.endsWith('/') ? './' : e.request;
        const cached = await cache.match(key, { ignoreSearch: true });
        const fresh = fetch(e.request).then(res => {
            if (res.ok) cache.put(key, res.clone());
            return res;
        }).catch(() => cached);
        return cached || fresh;
    }));
});
