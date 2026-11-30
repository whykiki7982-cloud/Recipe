/* RAP SYNC — 네트워크 우선 · 오프라인 캐시 대체 */
var CACHE = 'rapsync-pwa-2026-11-30-3';
var ASSETS = [
  './', './index.html', './manifest.json',
  './css/style.css',
  './js/otl.js', './js/data.js', './js/audio.js', './js/game.js', './js/studio.js', './js/app.js',
  './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () { }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  var isNav = req.mode === 'navigate';
  var isAudio = /\.(mp3|m4a|wav|ogg)$/i.test(url.pathname);
  e.respondWith(
    fetch(req, isNav ? { cache: 'no-store' } : undefined).then(function (res) {
      // 음원(otl.mp3)은 용량이 커서 설치 시점이 아니라 처음 재생할 때 런타임 캐시에 담는다
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () { }); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        if (isAudio) return Response.error();
        return Response.error();
      });
    })
  );
});
