/* SYLLABLE SNAP — 가사 말맛 싱크 · 네트워크 우선 · 오프라인 캐시 대체 */
const CACHE = 'rhythm-lab-2026-12-27-2';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './fonts/fonts.css', './fonts/SpaceGrotesk.woff2', './fonts/Pretendard-Regular.woff2', './fonts/Pretendard-SemiBold.woff2', './fonts/Pretendard-Bold.woff2', './fonts/Pretendard-ExtraBold.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate';
  e.respondWith(
    fetch(req, isNav ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy).catch(() => {})); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || (isNav ? caches.match('./index.html') : Response.error())))
  );
});
