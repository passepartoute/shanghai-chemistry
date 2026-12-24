/* =========================================================================
   2026 上海初中化学自学建构平台 · PWA Service Worker
   策略：Network-First（优先获取线上最新题库与实验逻辑）+ 离线缓存兜底（断网完全可用）
   ========================================================================= */
var CACHE_NAME = 'shanghai-chem-2026-v4';
var PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './vendor/three.min.js',
  './js/data/curriculum.js',
  './js/data/experiments.js',
  './js/data/quizzes.js',
  './js/core/store.js',
  './js/core/ui.js',
  './js/core/three-kit.js',
  './js/core/chem-kit.js',
  './js/core/app.js',
  './js/experiments/gas-prep.js',
  './js/experiments/co2-props.js',
  './js/experiments/air-oxygen.js',
  './js/experiments/water-electrolysis.js',
  './js/experiments/mass-conservation.js',
  './js/experiments/crude-salt.js',
  './js/experiments/solution-prep.js',
  './js/experiments/acid-base-test.js',
  './js/experiments/neutralization.js',
  './js/experiments/salt-fertilizer.js',
  './js/experiments/combustion.js',
  './js/experiments/metals-rust.js',
  './js/views/map.js',
  './js/views/learn.js',
  './js/views/library.js',
  './js/views/experiment-shell.js',
  './js/views/quiz.js',
  './js/views/mistakes.js',
  './js/views/help.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(req, copy);
        });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
