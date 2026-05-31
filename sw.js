// 财智 PWA Service Worker
const CACHE_NAME = 'caizhi-v1';
const ASSETS = [
  '/finance-tracker/',
  '/finance-tracker/index.html',
  '/finance-tracker/manifest.json',
  '/finance-tracker/icon-192.png',
  '/finance-tracker/icon-512.png'
];

// 安装：缓存核心资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 请求拦截：缓存优先策略（本地数据优先，保证离线可用）
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  
  // 跳过 CDN 资源（让浏览器正常请求）
  const url = new URL(event.request.url);
  if (url.hostname.includes('cdn.jsdelivr.net') || url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
