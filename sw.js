const CACHE_NAME = 'portella-evolution-360-v89';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './modules.js?v=12', './advanced.js?v=4', './social.js?v=4', './social-cloud.js?v=5', './evolution.js?v=13', './layout.js?v=5', './evolution-graphs.js?v=7', './cloud-sync.js?v=39', './comercial.js?v=5', './vendas.html', './termos.html', './privacidade.html', './pendencias.js?v=25'];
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
  const requestUrl = new URL(event.request.url);
  const isNavigation = event.request.mode === 'navigate' || requestUrl.pathname.endsWith('/index.html') || requestUrl.pathname.endsWith('/');
  if (isNavigation) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
      }
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
});