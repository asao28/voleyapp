// Service worker: guarda os arquivos no aparelho para o app abrir sem internet.
// Para publicar uma atualização, aumente o número da versão abaixo.
const CACHE = 'volei-v11';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './favicon.svg', './favicon-32.png',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './fonts/unbounded-500.woff2',
  './fonts/unbounded-700.woff2',
  './fonts/plex-sans-400.woff2',
  './fonts/plex-sans-500.woff2',
  './fonts/plex-sans-600.woff2',
  './fonts/plex-sans-700.woff2',
  './fonts/plex-mono-400.woff2',
  './fonts/plex-mono-500.woff2',
  './fonts/sora-300.woff2',
  './fonts/sora-700.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('volei-v') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Responde do cache na hora e, havendo internet, atualiza o cache em segundo plano.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/modelo/')) return; // modelo grande: guardado à parte, não passa pelo cache do app
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const net = fetch(e.request).then(resp => {
        if (resp && resp.ok && new URL(e.request.url).origin === location.origin) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => cached || caches.match('./index.html'));
      return cached || net;
    })
  );
});
