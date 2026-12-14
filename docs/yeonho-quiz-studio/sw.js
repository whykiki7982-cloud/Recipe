/* 연호 퀴즈 스튜디오 (키즈) — 캐시 v17 · 🦭 하프물범 확정 보이스 «뀨우우~ 뀨~!» */
const CACHE = 'yhq-kids-v17';
const BUD = ['quokka','mask','nagi','snowquokka','miko','eden','dokkaebi','ebi','redpanda','seal'];
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'assets/stages/yeonnam.webp',
  'assets/stages/hongdae.webp',
  'assets/stages/gocheok.webp',
  'assets/stages/haeundae.webp',
  'assets/stages/mars.webp',
  'assets/stages/underwater.webp',
  'assets/voice/letsgo.mp3', 'assets/voice/goodjob.mp3', 'assets/voice/alldone.mp3'
];
BUD.forEach(b => {
  CORE.push('assets/buddies/' + b + '.webp', 'assets/buddies/' + b + '-face.webp');
});
BUD.forEach(b => {
  /* v17 — 하프물범(seal) 확정 보이스가 들어와 미리 받기 목록에 넣었다 (레서판다는 아직 목소리 파일 없음) */
  if (b !== 'redpanda') CORE.push('assets/voice/' + b + '.mp3');
});

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 문서는 최신 우선, 실패하면 캐시
  if (req.mode === 'navigate' || /\/$|index\.html$/.test(url.pathname)) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('index.html', copy));
        return res;
      }).catch(() => caches.match('index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // 나머지는 캐시 우선
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => hit))
  );
});
