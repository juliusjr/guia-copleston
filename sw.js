// Guarda o guia no aparelho. Com internet, busca sempre a versão mais nova; sem internet, usa a guardada.
const CACHE = 'guia-copleston';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png'];
self.addEventListener('install', (ev) => {
  self.skipWaiting();
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
});
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.registration.scope)) return;
  ev.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(ev.request);
      if (r.ok) await cache.put(ev.request, r.clone());
      return r;
    } catch (erro) {
      const g = (await cache.match(ev.request, { ignoreSearch: true })) || (ev.request.mode === 'navigate' && (await cache.match('./')));
      if (g) return g;
      throw erro;
    }
  })());
});
