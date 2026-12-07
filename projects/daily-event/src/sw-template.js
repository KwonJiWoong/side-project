/* 소소 우체국 서비스 워커 — 버전과 파일 목록은 빌드할 때 채워짐 (vite.config.js swPlugin) */
const VERSION = '__VERSION__';
const CACHE = `sosopost-${VERSION}`;
const FILES = __FILES__;

/* 설치: 앱 화면에 필요한 파일을 미리 담아 둠 (인터넷이 없어도 열리게) */
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

/* 새 버전이 켜지면 예전 캐시 지우기 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sosopost-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  /* 같은 사이트의 GET만 다룸 (글꼴 · 통계 등 바깥 주소는 브라우저에 맡김) */
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  /* 페이지: 인터넷 먼저 → 안 되면 저장해 둔 화면 */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match(url.pathname, { ignoreSearch: true, ignoreVary: true })) || cache.match(url.pathname.startsWith('/en/') ? './en/index.html' : './index.html', { ignoreVary: true });
      })
    );
    return;
  }

  /* 이벤트 목록: 저장본을 바로 쓰고, 뒤에서 새로 받아 둠 */
  if (url.pathname.endsWith('/data/events.json')) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreVary: true });
        const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
        return cached || fresh;
      })
    );
    return;
  }

  /* 나머지(css · js · 그림): 저장본 먼저
     (모듈 스크립트는 Origin 헤더가 붙어 Vary 때문에 못 찾는 일이 있어 ignoreVary) */
  event.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req)));
});
