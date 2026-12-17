const CACHE_NAME = 'portella-evolution-360-v34';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './modules.js?v=7', './advanced.js?v=2', './social.js?v=2', './social-cloud.js?v=3', './evolution.js?v=4', './layout.js?v=1', './evolution-graphs.js?v=2', './cloud-sync.js?v=11', './comercial.js?v=4', './financeiro-360.js?v=1', './vendas.html', './termos.html', './privacidade.html'];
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