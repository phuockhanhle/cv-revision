// Có mạng: luôn lấy bản mới nhất (câu hỏi mới tự về máy). Mất mạng hoặc mạng chậm: dùng bản đã lưu.
const CACHE = 'cv-revision';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'parse.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'questions/topics.json'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' })));
    const topics = await (await cache.match('questions/topics.json')).json();
    await cache.addAll(topics.map((t) => new Request(`questions/${t.id}.md`, { cache: 'no-cache' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;

  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request.url, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));

  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(e.request.url, { ignoreSearch: true });
    if (!saved) return fresh;
    const slow = new Promise((r) => setTimeout(() => r(saved), 2500));
    return Promise.race([fresh.then((r) => (r.ok ? r : saved)).catch(() => saved), slow]);
  })());
});
