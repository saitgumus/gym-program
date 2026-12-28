// Tüm dosyaları tek sürüm olarak önbelleğe alır: salonda internet çekmese de çalışır.
// Sürümü node tools/check.js yazar; elle değiştirme.
const CACHE = 'antrenman-4280b1aff9';
const FILES = ['./', 'index.html', 'styles.css', 'js/figures.js', 'js/exercises.js', 'js/plan.js', 'js/engine.js', 'js/meals.js', 'js/ui.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'fonts/archivo-latin-wdth-normal.woff2', 'fonts/archivo-latin-ext-wdth-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('antrenman-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
