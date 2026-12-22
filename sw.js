// 離線也能玩：辨識模型存一次就好，其他檔案有網路時一律拿最新版
const APP = 'evergreen-app', VENDOR = 'evergreen-vendor-1.5.0';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(APP).then(c => c.addAll(['./', 'style.css', 'js/app.js', 'js/games.js', 'js/kit.js', 'js/vision.js', 'manifest.webmanifest'])));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('evergreen-') && k !== APP && k !== VENDOR) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const vendor = u.pathname.includes('/vendor/');
  e.respondWith((async () => {
    const c = await caches.open(vendor ? VENDOR : APP);
    if (vendor) { const hit = await c.match(e.request); if (hit) return hit; }
    try {
      const r = await fetch(e.request);
      if (r.status === 200) e.waitUntil(c.put(e.request, r.clone()).catch(() => {}));
      return r;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
