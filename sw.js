/* 인터넷이 되면 늘 새것을, 안 되면 저장해 둔 것을 보여 준다. */
const C = 'hoban2bl-13';
const CORE = ['./', 'index.html', 'app.css?v=13', 'app.js?v=13', 'dress.js?v=13', 'views.js?v=13', 'real3d.js?v=13', 'howto.js?v=13', 'data.js?v=13', 'units.js?v=13', 'manifest.webmanifest', 'notice.json', 'assets/welcome.webp', 'assets/logo.webp', 'assets/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('hoban2bl-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.endsWith('.mp4')) return; // 영상은 휴대폰에 쌓아 두지 않는다
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(u.pathname.endsWith('/notice.json') ? 'notice.json' : e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
