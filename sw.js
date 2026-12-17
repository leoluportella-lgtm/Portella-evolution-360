const CACHE_NAME = 'portella-evolution-360-v71';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './modules.js?v=10', './advanced.js?v=4', './social.js?v=4', './social-cloud.js?v=5', './evolution.js?v=11', './layout.js?v=4', './evolution-graphs.js?v=7', './cloud-sync.js?v=37', './comercial.js?v=4', './vendas.html', './termos.html', './privacidade.html', './pendencias.js?v=16'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
});