/* 🛒 오늘의 알뜰 장보기 — 오프라인 캐시 + 데이터 자동 갱신
   · 화면/아이콘/이미지: 캐시 먼저 (빠르게 뜨고 오프라인에서도 보임)
   · deals-data.js 와 페이지 이동: 네트워크 먼저 (새 특가가 바로 반영)
*/
var CACHE = 'deals-pwa-2026-12-25-1';

var ASSETS = [
  './',
  './index.html',
  './deals-data.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './favicon-32.png',
  './apple-touch-icon.png',
  /* 오늘(2026-12-25) 상품 사진 */
  './img/20261225-01.webp', './img/20261225-02.webp', './img/20261225-03.webp',
  './img/20261225-04.webp', './img/20261225-05.webp', './img/20261225-06.webp',
  './img/20261225-07.webp', './img/20261225-08.webp', './img/20261225-09.webp',
  './img/20261225-10.webp', './img/20261225-11.webp', './img/20261225-12.webp',
  './img/20261225-13.webp', './img/20261225-14.webp',
  /* 2026-12-22 상품 사진 */
  './img/20261222-01.webp', './img/20261222-02.webp', './img/20261222-03.webp',
  './img/20261222-04.webp', './img/20261222-05.webp', './img/20261222-06.webp',
  './img/20261222-07.webp', './img/20261222-08.webp', './img/20261222-09.webp',
  './img/20261222-10.webp', './img/20261222-11.webp', './img/20261222-12.webp',
  './img/20261222-13.webp', './img/20261222-14.webp',
  /* 2026-12-20 상품 사진 */
  './img/20261220-01.webp', './img/20261220-02.webp', './img/20261220-03.webp',
  './img/20261220-04.webp', './img/20261220-05.webp', './img/20261220-06.webp',
  './img/20261220-07.webp', './img/20261220-08.webp', './img/20261220-09.webp',
  './img/20261220-10.webp', './img/20261220-11.webp', './img/20261220-12.webp',
  './img/20261220-13.webp', './img/20261220-14.webp',
  /* 2026-12-19 상품 사진 */
  './img/20261219-01.webp', './img/20261219-02.webp', './img/20261219-03.webp',
  './img/20261219-04.webp', './img/20261219-05.webp', './img/20261219-06.webp',
  './img/20261219-07.webp', './img/20261219-08.webp', './img/20261219-09.webp',
  './img/20261219-10.webp', './img/20261219-11.webp', './img/20261219-12.webp',
  './img/20261219-13.webp', './img/20261219-14.webp',
  /* 2026-12-18 상품 사진 */
  './img/20261218-01.webp', './img/20261218-02.webp', './img/20261218-03.webp',
  './img/20261218-04.webp', './img/20261218-05.webp', './img/20261218-06.webp',
  './img/20261218-07.webp', './img/20261218-08.webp', './img/20261218-09.webp',
  './img/20261218-10.webp', './img/20261218-11.webp', './img/20261218-12.webp',
  './img/20261218-13.webp', './img/20261218-14.webp',
  /* 2026-12-17 상품 사진 */
  './img/20261217-01.webp', './img/20261217-02.webp', './img/20261217-03.webp',
  './img/20261217-04.webp', './img/20261217-05.webp', './img/20261217-06.webp',
  './img/20261217-07.webp', './img/20261217-08.webp', './img/20261217-09.webp',
  './img/20261217-10.webp', './img/20261217-11.webp', './img/20261217-12.webp',
  './img/20261217-13.webp', './img/20261217-14.webp',
  /* 2026-12-16 상품 사진 */
  './img/20261216-01.webp', './img/20261216-02.webp', './img/20261216-03.webp',
  './img/20261216-04.webp', './img/20261216-05.webp', './img/20261216-06.webp',
  './img/20261216-07.webp', './img/20261216-08.webp', './img/20261216-09.webp',
  './img/20261216-10.webp', './img/20261216-11.webp', './img/20261216-12.webp',
  './img/20261216-13.webp', './img/20261216-14.webp',
  /* 2026-12-15 상품 사진 */
  './img/20261215-01.webp', './img/20261215-02.webp', './img/20261215-03.webp',
  './img/20261215-04.webp', './img/20261215-05.webp', './img/20261215-06.webp',
  './img/20261215-07.webp', './img/20261215-08.webp', './img/20261215-09.webp',
  './img/20261215-10.webp', './img/20261215-11.webp', './img/20261215-12.webp',
  './img/20261215-13.webp', './img/20261215-14.webp',
  /* 2026-12-14 상품 사진 */
  './img/20261214-01.webp', './img/20261214-02.webp', './img/20261214-03.webp',
  './img/20261214-04.webp', './img/20261214-05.webp', './img/20261214-06.webp',
  './img/20261214-07.webp', './img/20261214-08.webp', './img/20261214-09.webp',
  './img/20261214-10.webp', './img/20261214-11.webp', './img/20261214-12.webp',
  './img/20261214-13.webp',
  /* 2026-12-13 상품 사진 */
  './img/20261213-01.webp', './img/20261213-02.webp', './img/20261213-03.webp',
  './img/20261213-04.webp', './img/20261213-05.webp', './img/20261213-06.webp',
  './img/20261213-07.webp', './img/20261213-08.webp', './img/20261213-09.webp',
  './img/20261213-10.webp', './img/20261213-11.webp', './img/20261213-12.webp',
  './img/20261213-13.webp', './img/20261213-14.webp',
  /* 2026-12-12 상품 사진 */
  './img/20261212-01.webp', './img/20261212-02.webp', './img/20261212-03.webp',
  './img/20261212-04.webp', './img/20261212-05.webp', './img/20261212-06.webp',
  './img/20261212-07.webp', './img/20261212-08.webp', './img/20261212-09.webp',
  './img/20261212-10.webp', './img/20261212-11.webp', './img/20261212-12.webp',
  './img/20261212-13.webp',
  /* 2026-12-11 상품 사진 */
  './img/20261211-01.webp', './img/20261211-02.webp', './img/20261211-03.webp',
  './img/20261211-04.webp', './img/20261211-05.webp', './img/20261211-06.webp',
  './img/20261211-07.webp', './img/20261211-08.webp', './img/20261211-09.webp',
  './img/20261211-10.webp', './img/20261211-11.webp', './img/20261211-12.webp',
  './img/20261211-13.webp',
  /* 2026-12-10 상품 사진 */
  './img/20261210-01.webp', './img/20261210-02.webp', './img/20261210-03.webp',
  './img/20261210-04.webp', './img/20261210-05.webp', './img/20261210-06.webp',
  './img/20261210-07.webp', './img/20261210-08.webp', './img/20261210-09.webp',
  './img/20261210-10.webp', './img/20261210-11.webp', './img/20261210-12.webp',
  './img/20261210-13.webp', './img/20261210-14.webp',
  /* 2026-12-09 상품 사진 */
  './img/20261209-01.webp', './img/20261209-02.webp', './img/20261209-03.webp',
  './img/20261209-04.webp', './img/20261209-05.webp', './img/20261209-06.webp',
  './img/20261209-07.webp', './img/20261209-08.webp', './img/20261209-09.webp',
  './img/20261209-10.webp', './img/20261209-11.webp', './img/20261209-12.webp',
  './img/20261209-13.webp', './img/20261209-14.webp',
  /* 2026-12-08 상품 사진 */
  './img/20261208-01.webp', './img/20261208-02.webp', './img/20261208-03.webp',
  './img/20261208-04.webp', './img/20261208-05.webp', './img/20261208-06.webp',
  './img/20261208-07.webp', './img/20261208-08.webp', './img/20261208-09.webp',
  './img/20261208-10.webp', './img/20261208-11.webp', './img/20261208-12.webp',
  './img/20261208-13.webp', './img/20261208-14.webp',
  /* 2026-12-07 상품 사진 */
  './img/20261207-01.webp', './img/20261207-02.webp', './img/20261207-03.webp',
  './img/20261207-04.webp', './img/20261207-05.webp', './img/20261207-06.webp',
  './img/20261207-07.webp', './img/20261207-08.webp', './img/20261207-09.webp',
  './img/20261207-10.webp', './img/20261207-11.webp', './img/20261207-12.webp',
  './img/20261207-13.webp',
  /* 2026-12-06 상품 사진 */
  './img/20261206-01.webp', './img/20261206-02.webp', './img/20261206-03.webp',
  './img/20261206-04.webp', './img/20261206-05.webp', './img/20261206-06.webp',
  './img/20261206-07.webp', './img/20261206-08.webp', './img/20261206-09.webp',
  './img/20261206-10.webp', './img/20261206-11.webp', './img/20261206-12.webp',
  './img/20261206-13.webp', './img/20261206-14.webp',
  /* 2026-12-05 상품 사진 */
  './img/20261205-01.webp', './img/20261205-02.webp', './img/20261205-03.webp',
  './img/20261205-04.webp', './img/20261205-05.webp', './img/20261205-06.webp',
  './img/20261205-07.webp', './img/20261205-08.webp', './img/20261205-09.webp',
  './img/20261205-10.webp', './img/20261205-11.webp', './img/20261205-12.webp',
  './img/20261205-13.webp', './img/20261205-14.webp',
  /* 2026-12-04 상품 사진 */
  './img/20261204-01.webp', './img/20261204-02.webp', './img/20261204-03.webp',
  './img/20261204-04.webp', './img/20261204-05.webp', './img/20261204-06.webp',
  './img/20261204-07.webp', './img/20261204-08.webp', './img/20261204-09.webp',
  './img/20261204-10.webp', './img/20261204-11.webp', './img/20261204-12.webp',
  './img/20261204-13.webp', './img/20261204-14.webp',
  /* 지난 특가 사진 (찜·구매 기록에 남은 옛 상품용) */
  './img/20261203-01.webp', './img/20261203-02.webp', './img/20261203-03.webp',
  './img/20261203-04.webp', './img/20261203-05.webp', './img/20261203-06.webp',
  './img/20261203-07.webp', './img/20261203-08.webp', './img/20261203-09.webp',
  './img/20261203-10.webp', './img/20261203-11.webp', './img/20261203-12.webp',
  './img/20261203-13.webp', './img/20261203-14.webp',
  './img/k1.webp', './img/k2.webp', './img/k3.webp', './img/k4.webp',
  './img/k5.webp', './img/k6.webp', './img/k7.webp',
  './img/o1.webp', './img/o2.webp', './img/o3.webp',
  './img/t2.webp'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(ASSETS.map(function(u){
        return c.add(new Request(u, {cache: 'reload'})).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function isData(url){
  return /deals-data\.js$/.test(url.pathname);
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch(err){ return; }
  if (url.origin !== self.location.origin) return;   /* 바깥 사이트 요청은 그대로 */

  /* 데이터·페이지: 네트워크 먼저 → 실패하면 캐시 */
  if (req.mode === 'navigate' || isData(url)){
    e.respondWith(
      fetch(req, {cache: 'no-store'}).then(function(res){
        if (res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy).catch(function(){}); });
        }
        return res;
      }).catch(function(){
        return caches.match(req).then(function(hit){
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        });
      })
    );
    return;
  }

  /* 그 밖의 정적 파일: 캐시 먼저 → 없으면 받아서 저장 */
  e.respondWith(
    caches.match(req).then(function(hit){
      if (hit) return hit;
      return fetch(req).then(function(res){
        if (res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy).catch(function(){}); });
        }
        return res;
      });
    })
  );
});
