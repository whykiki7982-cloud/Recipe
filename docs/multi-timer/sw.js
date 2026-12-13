/* 멀티 타이머 — 네트워크 우선 · 오프라인 캐시 대체 */
const CACHE = "multi-timer-2026-12-13-1";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png",
  "./img/harp-seal.webp",
  "./audio/letsgo.mp3", "./audio/done_goodjob.mp3"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch(err){ return; }
  if(url.origin !== self.location.origin) return;

  // 오디오는 캐시 우선(용량이 커서 다시 받지 않게)
  if(/\/audio\//.test(url.pathname)){
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if(res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy).catch(() => {})); }
      return res;
    }).catch(() => Response.error())));
    return;
  }

  const isNav = req.mode === "navigate";
  e.respondWith(
    fetch(req, isNav ? {cache:"no-store"} : undefined)
      .then(res => {
        if(res && res.ok){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy).catch(() => {}));
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || (isNav ? caches.match("./index.html") : Response.error())))
  );
});
