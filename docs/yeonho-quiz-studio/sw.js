/* 연호 퀴즈 스튜디오 (키즈) — 캐시 v7 */
const CACHE = 'yhq-kids-v7';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'assets/stage/yeonnam.webp',
  'assets/buddies/quokka.webp', 'assets/buddies/quokka-face.webp',
  'assets/buddies/mask.webp', 'assets/buddies/mask-face.webp',
  'assets/buddies/nagi.webp', 'assets/buddies/nagi-face.webp',
  'assets/buddies/snowquokka.webp', 'assets/buddies/snowquokka-face.webp',
  'assets/buddies/miko.webp', 'assets/buddies/miko-face.webp',
  'assets/buddies/eden.webp', 'assets/buddies/eden-face.webp',
  'assets/buddies/sera.webp', 'assets/buddies/sera-face.webp',
  'assets/buddies/dokkaebi.webp', 'assets/buddies/dokkaebi-face.webp',
  'assets/buddies/ebi.webp', 'assets/buddies/ebi-face.webp',
  'assets/buddies/redpanda.webp', 'assets/buddies/redpanda-face.webp',
  'assets/voice/quokka.mp3', 'assets/voice/mask.mp3', 'assets/voice/nagi.mp3',
  'assets/voice/snowquokka.mp3', 'assets/voice/miko.mp3', 'assets/voice/eden.mp3',
  'assets/voice/sera.mp3', 'assets/voice/dokkaebi.mp3', 'assets/voice/ebi.mp3',
  'assets/voice/letsgo.mp3', 'assets/voice/goodjob.mp3', 'assets/voice/alldone.mp3'
];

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
