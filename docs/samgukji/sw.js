/* 삼국지 만화 — 오프라인에서도 읽히도록 컷 그림을 미리 담아 둡니다.
   새 회차를 올릴 때는 아래 CACHE 이름의 날짜/번호를 꼭 바꿔 주세요. */
var CACHE = 'samgukji-2026-12-12-1';

var CORE = [
  './', './index.html', './episodes-data.js', './characters-data.js', './map-data.js', './manifest.json', './cover.webp',
  './icon-180.png', './icon-192.png', './icon-512.png',
  './portraits/liubei.webp', './portraits/guanyu.webp', './portraits/zhangfei.webp', './portraits/zhangjue.webp',
  './portraits/caocao.webp', './portraits/hejin.webp', './portraits/yuanshao.webp', './portraits/dongzhuo.webp',
  './portraits/dingyuan.webp', './portraits/lvbu.webp',
  './portraits/wangyun.webp', './portraits/xiandi.webp', './portraits/chengong.webp',
  './portraits/sunjian.webp', './portraits/huaxiong.webp', './portraits/gongsunzan.webp',
  './portraits/liru.webp', './portraits/caohong.webp', './portraits/liubiao.webp', './portraits/xurong.webp',
  './portraits/diaochan.webp', './portraits/shisunrui.webp', './portraits/lijue.webp', './portraits/guosi.webp',
  './portraits/jiaxu.webp', './portraits/zhangji.webp', './portraits/fanchou.webp',
  './portraits/mateng.webp', './portraits/hansui.webp', './portraits/machao.webp',
  './portraits/taoqian.webp', './portraits/zhangai.webp', './portraits/xunyu.webp',
  './portraits/gongrong.webp', './portraits/taishici.webp', './portraits/zhaoyun.webp', './portraits/guojia.webp'
];

var EP1 = [];
for (var i = 1; i <= 12; i++) {
  EP1.push('./ep01/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var EP2 = [];
for (var j = 1; j <= 12; j++) {
  EP2.push('./ep02/panel' + (j < 10 ? '0' + j : j) + '.webp');
}
var EP3 = [];
for (var k = 1; k <= 12; k++) {
  EP3.push('./ep03/panel' + (k < 10 ? '0' + k : k) + '.webp');
}
var EP4 = [];
for (var m = 1; m <= 12; m++) {
  EP4.push('./ep04/panel' + (m < 10 ? '0' + m : m) + '.webp');
}
var EP5 = [];
for (var n = 1; n <= 12; n++) {
  EP5.push('./ep05/panel' + (n < 10 ? '0' + n : n) + '.webp');
}
var EP6 = [];
for (var p6 = 1; p6 <= 14; p6++) {
  EP6.push('./ep06/panel' + (p6 < 10 ? '0' + p6 : p6) + '.webp');
}
var EP7 = [];
for (var p7 = 1; p7 <= 14; p7++) {
  EP7.push('./ep07/panel' + (p7 < 10 ? '0' + p7 : p7) + '.webp');
}
var EP8 = [];
for (var p8 = 1; p8 <= 14; p8++) {
  EP8.push('./ep08/panel' + (p8 < 10 ? '0' + p8 : p8) + '.webp');
}
var EP9 = [];
for (var p9 = 1; p9 <= 14; p9++) {
  EP9.push('./ep09/panel' + (p9 < 10 ? '0' + p9 : p9) + '.webp');
}
var EP10 = [];
for (var p10 = 1; p10 <= 15; p10++) {
  EP10.push('./ep10/panel' + (p10 < 10 ? '0' + p10 : p10) + '.webp');
}
var EP11 = [];
for (var p11 = 1; p11 <= 14; p11++) {
  EP11.push('./ep11/panel' + (p11 < 10 ? '0' + p11 : p11) + '.webp');
}
var EP12 = [];
for (var p12 = 1; p12 <= 15; p12++) {
  EP12.push('./ep12/panel' + (p12 < 10 ? '0' + p12 : p12) + '.webp');
}
var EP13 = [];
for (var p13 = 1; p13 <= 15; p13++) {
  EP13.push('./ep13/panel' + (p13 < 10 ? '0' + p13 : p13) + '.webp');
}
var ASSETS = CORE.concat(EP1).concat(EP2).concat(EP3).concat(EP4).concat(EP5).concat(EP6).concat(EP7).concat(EP8).concat(EP9).concat(EP10).concat(EP11).concat(EP12).concat(EP13);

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
