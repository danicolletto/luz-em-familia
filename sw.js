// Service worker: o "porteiro" do app.
// Na primeira visita, ele guarda uma cópia dos arquivos no celular.
// Nas próximas, entrega essa cópia na hora — por isso o app abre mesmo sem internet.

const VERSAO = 'luz-v1'; // ao mudar o app, troque para luz-v2, luz-v3...
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((nomes) =>
      Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Entrega a cópia guardada; em paralelo, busca a versão nova para a próxima vez.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const guardado = await cache.match(e.request);
      const daRede = fetch(e.request)
        .then((resp) => {
          if (resp && (resp.ok || resp.type === 'opaque')) cache.put(e.request, resp.clone());
          return resp;
        })
        .catch(() => guardado);
      return guardado || daRede;
    })
  );
});
