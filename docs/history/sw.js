/* 한국사 만화 — 오프라인에서도 읽히도록 그림을 미리 담아 둡니다.
   새 회차를 올릴 때는 아래 CACHE 이름의 날짜/번호를 꼭 바꿔 주세요. */
var CACHE = 'history-2026-12-12-1';

var CORE = [
  './', './index.html',
  './episodes-data.js', './characters-data.js', './map-data.js', './artifacts-data.js',
  './manifest.json', './cover.webp',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png',
  './portraits/hwanung.webp', './portraits/ungnyeo.webp', './portraits/dangun.webp',
  './portraits/junwang.webp', './portraits/wiman.webp', './portraits/ugeo.webp', './portraits/hanwudi.webp',
  './portraits/jumong.webp', './portraits/onjo.webp', './portraits/hyeokgeose.webp', './portraits/suro.webp',
  './portraits/geunchogo.webp', './portraits/sosurim.webp', './portraits/gwanggaeto.webp', './portraits/jangsu.webp',
  './portraits/muryeong.webp', './portraits/seong.webp', './portraits/jijeung.webp', './portraits/beopheung.webp', './portraits/jinheung.webp',
  './portraits/yeongyang.webp', './portraits/eulji.webp', './portraits/suiyangje.webp',
  './portraits/yeongaesomun.webp', './portraits/dangtaejong.webp', './portraits/ansiseongju.webp',
  './portraits/chunchu.webp', './portraits/yusin.webp', './portraits/gyebaek.webp', './portraits/uija.webp',
  './portraits/munmu.webp', './portraits/danggojong.webp', './portraits/anseung.webp', './portraits/geommojam.webp',
  './portraits/sinmun.webp', './portraits/daejoyeong.webp', './portraits/wonhyo.webp', './portraits/uisang.webp',
  './portraits/jangbogo.webp', './portraits/choechiwon.webp', './portraits/heonchang.webp',
  './portraits/wanggeon.webp', './portraits/gyeonhwon.webp', './portraits/gungye.webp', './portraits/gyeongsun.webp',
  './artifacts/bipah-donggeom.webp', './artifacts/goindol.webp', './artifacts/misongni-pot.webp',
  './artifacts/sehyung-sword.webp', './artifacts/janmunui-mirror.webp', './artifacts/iron-farmtool.webp',
  './artifacts/howu-bowl.webp', './artifacts/naju-crown.webp', './artifacts/cheonmachong-crown.webp',
  './artifacts/gwanggaeto-stele.webp', './artifacts/chiljido.webp', './artifacts/muyongchong-hunting.webp',
  './artifacts/muryeong-crown.webp', './artifacts/baekje-incense.webp', './artifacts/jinheung-stele.webp',
  './artifacts/goguryeo-armor.webp', './artifacts/goguryeo-horsegear.webp', './artifacts/samguksagi.webp',
  './artifacts/goguryeo-helmet.webp', './artifacts/goguryeo-arrowheads.webp', './artifacts/ansiseong-fortress.webp',
  './artifacts/jeongnim-pagoda.webp', './artifacts/neungsan-reliquary.webp', './artifacts/sataek-stele.webp',
  './artifacts/gamunsa-pagoda.webp', './artifacts/munmu-tomb.webp', './artifacts/munmu-stele.webp',
  './artifacts/seongdeok-bell.webp', './artifacts/seokgatap.webp', './artifacts/balhae-lantern.webp',
  './artifacts/cheonghae-palisade.webp', './artifacts/seongjusa-stele.webp', './artifacts/borimsa-ironbuddha.webp',
  './artifacts/gaetae-triad.webp', './artifacts/gwanchoksa-mireuk.webp', './artifacts/hasa-ironbuddha.webp'
];

var EP1 = [];
for (var i = 1; i <= 12; i++) {
  EP1.push('./ep01/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var EP2 = [];
for (var i = 1; i <= 12; i++) {
  EP2.push('./ep02/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var EP3 = [];
for (var i = 1; i <= 12; i++) {
  EP3.push('./ep03/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var EP4 = [];
for (var i = 1; i <= 12; i++) {
  EP4.push('./ep04/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP4.push('./ep04/cover.webp');
var EP5 = [];
for (var i = 1; i <= 14; i++) {
  EP5.push('./ep05/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP5.push('./ep05/cover.webp');
var EP6 = [];
for (var i = 1; i <= 14; i++) {
  EP6.push('./ep06/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP6.push('./ep06/cover.webp');
var EP7 = [];
for (var i = 1; i <= 14; i++) {
  EP7.push('./ep07/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP7.push('./ep07/cover.webp');
var EP8 = [];
for (var i = 1; i <= 14; i++) {
  EP8.push('./ep08/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP8.push('./ep08/cover.webp');
var EP9 = [];
for (var i = 1; i <= 14; i++) {
  EP9.push('./ep09/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP9.push('./ep09/cover.webp');
var EP10 = [];
for (var i = 1; i <= 14; i++) {
  EP10.push('./ep10/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP10.push('./ep10/cover.webp');
var EP11 = [];
for (var i = 1; i <= 14; i++) {
  EP11.push('./ep11/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP11.push('./ep11/cover.webp');
var EP12 = [];
for (var i = 1; i <= 14; i++) {
  EP12.push('./ep12/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
EP12.push('./ep12/cover.webp');
var ASSETS = CORE.concat(EP1).concat(EP2).concat(EP3).concat(EP4).concat(EP5).concat(EP6).concat(EP7).concat(EP8).concat(EP9).concat(EP10).concat(EP11).concat(EP12);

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
  if (url.origin !== self.location.origin) return;

  var isNav = req.mode === 'navigate';

  if (isNav) {
    /* 화면은 새것 우선, 인터넷이 없으면 저장해 둔 화면 */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
    return;
  }

  /* 그림·데이터는 저장된 것 우선 (빠르게, 데이터 아끼기) */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); });
        }
        return res;
      }).catch(function () { return Response.error(); });
    })
  );
});
