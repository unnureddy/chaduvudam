// Keeps the whole game on the phone so it works without internet.
// With internet, it quietly fetches newer files for the next visit.
var CACHE = 'chaduvudam-3';
var FILES = ['./', 'index.html', 'css/style.css', 'js/engine.js', 'js/voice.js', 'js/app.js',
  'data/level1.js', 'data/level2.js', 'data/level3.js', 'data/level4.js', 'data/level5.js', 'data/level6.js', 'data/level7.js', 'data/real.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('chaduvudam-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var fresh = fetch(e.request, { cache: 'no-cache' }).then(function (r) {
        if (r.ok) c.put(e.request.url.split('?')[0], r.clone());
        return r;
      });
      if (!hit) return fresh;
      e.waitUntil(fresh.catch(function () {}));
      return hit;
    });
  }));
});
