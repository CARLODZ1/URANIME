/* كاش البوسترات: من الكاش أولاً، وإلا من النت ونخبّيوها */
const C = 'posters-v1', MAX = 250;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.destination !== 'image' || u.origin === self.location.origin || !/^https?:$/.test(u.protocol)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(r.url);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      e.waitUntil((async () => {
        const keys = await c.keys();
        await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX + 1)).map((k) => c.delete(k)));
        await c.put(r.url, copy);
      })().catch(() => caches.delete(C)));
    }
    return res;
  })());
});
