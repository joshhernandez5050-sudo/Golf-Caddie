// Newest version when online, saved copy when there's no signal
const CACHE = 'golf-caddie';
const FILES = ['./', 'index.html', 'caddie.js', 'icon.png.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request, {cache: 'no-cache'}).then(async r => { if (r.ok) await cache.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    net.catch(() => {});
    // weak signal: don't leave the player staring at a blank page
    return Promise.race([net.then(r => r.ok ? r : hit).catch(() => hit), new Promise(res => setTimeout(() => res(hit), 3000))]);
  })());
});
