// كاش البوسترات: من الكاش أولاً، وإلا من النت ونخزنوها
const CACHE = 'posters-v1', MAX = 5000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const trim = async (c) => { const k = await c.keys(); await Promise.all(k.slice(0, Math.max(0, k.length - MAX)).map((r) => c.delete(r))); };
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.destination !== 'image' || new URL(r.url).origin === self.location.origin) return;
  e.respondWith((async () => {
    let c, hit;
    try { c = await caches.open(CACHE); hit = await c.match(r.url); } catch {}
    if (hit) return hit;
    const res = await fetch(r);
    if (c && (res.ok || res.type === 'opaque')) e.waitUntil(c.put(r.url, res.clone()).then(() => trim(c)).catch(() => {}));
    return res;
  })());
});
// إلا صورة ما تحمّلاتش نحيدوها من الكاش
self.addEventListener('message', (e) => { if (e.data && e.data.drop) e.waitUntil(caches.open(CACHE).then((c) => c.delete(e.data.drop))); });
