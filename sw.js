const CACHE_PREFIX = 'family-tree-';
const CACHE_NAME = CACHE_PREFIX + 'v2';
const NETWORK_TIMEOUT = 3000; // мс

// Все файлы приложения для кэширования
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './profile-modal-styles.css',
  './src/ui/TreeDock.css',
  './d3.v7.min.js',
  './xlsx.full.min.js',
  './FileSaver.min.js',
  './src/utils/escape.js',
  './src/utils/dataStorage.js',
  './src/core/DataManager.js',
  './src/core/FamilyTree.js',
  './src/core/TreeVisualizer.js',
  './src/utils/importExcel.js',
  './src/utils/exportExcel.js',
  './src/utils/exportTree.js',
  './src/auth.js',
  './src/utils/notifications.js',
  './src/ui/forms.js',
  './src/ui/table.js',
  './src/ui/ProfileModal.js',
  './src/ui/modals.js',
  './src/utils/GitHubSync.js',
  './src/utils/github-integration.js',
  './src/ui/TreeDock.js',
  './src/ui/app.js',
  './photos/placeholder.svg',
  './data/people.json',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
  './map.html',
];

// Установка — кэшируем все файлы
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('📦 SW: кэшируем файлы...');
      // Кэшируем каждый файл отдельно, чтобы ошибка одного не блокировала остальные
      return Promise.allSettled(
        ASSETS.map(url => cache.add(new Request(url, { cache: 'reload' })).catch(err => {
          console.warn('⚠️ SW: не удалось кэшировать:', url, err.message);
        }))
      );
    }).then(() => {
      console.log('✅ SW: установка завершена');
      return self.skipWaiting();
    })
  );
});

// Активация — удаляем старые кэши
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        // на github.io кэши общие для всех проектов: чужие не трогаем
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => {
          console.log('🗑️ SW: удаляем старый кэш:', key);
          return caches.delete(key);
        })
      )
    ).then(() => {
      console.log('✅ SW: активирован');
      return self.clients.claim();
    })
  );
});

// Свой код и данные — сначала сеть, при сбое или долгом ответе кэш
async function networkFirst(event) {
  // Ключ без ?v=…: одна копия на файл, офлайн находится при любых параметрах
  const url = new URL(event.request.url);
  const key = url.origin + url.pathname;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(key);
  const network = fetch(event.request, { cache: 'no-cache' }).then(async response => {
    if (response.ok && !response.redirected) await cache.put(key, response.clone()).catch(() => {});
    return response;
  });
  if (!cached) return network;
  // После таймаута даём сети догрузиться и обновить кэш
  event.waitUntil(network.catch(() => {}));
  const timeout = new Promise(done => setTimeout(done, NETWORK_TIMEOUT, cached));
  return Promise.race([network.catch(() => cached), timeout]);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone()).catch(() => {});
  return response;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  // Запросы с токеном не перехватываем и не сохраняем
  if (url.hostname === 'api.github.com') return;
  // Тайлы карты кэширует сам браузер по правилам OpenStreetMap
  if (url.hostname === 'tile.openstreetmap.org') return;

  event.respondWith(url.origin === self.location.origin
    ? networkFirst(event)
    : cacheFirst(event.request));
});

// Сообщение от приложения — принудительное обновление кэша
self.addEventListener('message', event => {
  if (event.data === 'CLEAR_CACHE') {
    caches.delete(CACHE_NAME).then(() => {
      console.log('🗑️ SW: кэш очищен по запросу');
    });
  }
});
