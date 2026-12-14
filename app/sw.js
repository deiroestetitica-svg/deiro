// Service worker do app DEIRO: guarda as telas para abrir rápido e funcionar sem internet.
// Os dados (agendamentos) sempre vêm da internet.
const CACHE = 'deiro-app-v5';
const SHELL = ['./', './index.html', './app.css', './app.js', './config.js', './pix.js', './manifest.webmanifest', './icons/deiro-192.png', './icons/deiro-512.png', './icons/logo-original.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // planilha e WhatsApp: direto na internet
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
