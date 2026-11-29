/* 우리 가족 톡 — 앱 캐시 + 알림 팝업(안드로이드 크롬·삼성 인터넷)
   캐시 버전을 올리면 폰이 새 파일을 받아 갱신해요. */
var CACHE = 'minjeong-familytalk-pwa-2026-11-29-2';
var ASSETS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png', './icon.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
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
  if (url.origin !== self.location.origin) return;   /* Firebase·폰트 CDN 등 바깥 요청은 그대로 */

  var isNav = req.mode === 'navigate';
  e.respondWith(
    fetch(req, isNav ? { cache: 'no-store' } : undefined).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (isNav) return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});

/* ---------------------------------------------------------
   알림
   · 알림은 페이지가 아니라 여기(서비스 워커)에서 띄워요.
     안드로이드에서는 페이지의 new Notification() 이 동작하지 않아요.
   · 알림을 누르면 이미 열려 있는 앱으로 돌아가고, 앱에 "대화방 열기"를 알려 줘요.
   --------------------------------------------------------- */

function openApp(data) {
  var target = (data && data.url) || './';
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0) {
        try { c.postMessage({ type: 'ft-open-chat' }); } catch (err) { }
        if ('focus' in c) return c.focus().catch(function () { });
        return c;
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  }).catch(function () { });
}

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(openApp(e.notification.data));
});

/* 나중에 서버 푸시(Web Push)를 붙이면 이 핸들러가 그대로 알림을 띄워요.
   지금은 GitHub Pages(정적 호스팅)라 서버가 없어서 실제 푸시는 오지 않아요. */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || '💬 우리 가족 톡';
  var opts = {
    body: d.body || '새 메시지가 도착했어요',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || ('ft-push-' + Date.now()),
    renotify: true,
    vibrate: [90, 50, 90],
    data: d.data || { url: location.href }
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

/* 페이지가 "다 읽었어요" 하면 알림창의 가족 톡 알림을 정리해요
   → 안드로이드 홈화면 아이콘의 점(배지)도 함께 사라져요 */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type !== 'ft-close-notifications') return;
  e.waitUntil(
    self.registration.getNotifications().then(function (list) {
      list.forEach(function (n) {
        var t = n.tag || '';
        if (t.indexOf('ft-msg-') === 0 || t.indexOf('ft-test-') === 0) { try { n.close(); } catch (err) { } }
      });
    }).catch(function () { })
  );
});
