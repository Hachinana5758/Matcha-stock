const CACHE_NAME = 'eve-matcha-master-v24';
const NETWORK_FALLBACK_TIMEOUT_MS = 3500;
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/src/engine.js',
  '/src/i18n.js',
  '/src/storage.js',
  '/src/app.js',
  '/assets/logo-matcha.jpg',
  '/assets/hero-matcha.jpg',
  '/manifest.json',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png'
];

const STATIC_CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Never cache API routes or external REST traffic
  if (url.pathname.startsWith('/api/') || url.hostname.endsWith('.supabase.co') || url.pathname.includes('/rest/v1/')) {
    return;
  }

  // Same-origin app assets: Fast-Fallback Network-First (3500ms timeout when cached)
  if (url.origin === self.location.origin) {
    let resolveCacheTask;
    const cacheTask = new Promise((resolve) => {
      resolveCacheTask = resolve;
    });
    event.waitUntil(cacheTask);

    const networkPromise = fetch(event.request).then(
      (res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, clone))
            .catch(() => {})
            .finally(() => resolveCacheTask());
        } else {
          resolveCacheTask();
        }
        return res;
      },
      (err) => {
        resolveCacheTask();
        throw err;
      }
    );
    // Suppress unhandled rejection if network rejects before caches.match settles or after timeout wins
    networkPromise.catch(() => {});

    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) {
          let timerId = null;
          const timeoutPromise = new Promise((resolve) => {
            timerId = setTimeout(() => resolve(cached), NETWORK_FALLBACK_TIMEOUT_MS);
          });
          const settledNetwork = networkPromise.then(
            (res) => {
              if (timerId !== null) clearTimeout(timerId);
              return res;
            },
            () => {
              if (timerId !== null) clearTimeout(timerId);
              return cached;
            }
          );
          return Promise.race([settledNetwork, timeoutPromise]);
        }

        return networkPromise.catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html').then((shell) => shell || new Response('', { status: 503 }));
          }
          return new Response('', { status: 503 });
        });
      })
    );
    return;
  }

  // Trusted static CDNs (Tailwind, Chart.js, Lucide, Google Fonts): Stale-while-revalidate for offline PWA
  if (STATIC_CDN_HOSTS.has(url.hostname)) {
    let resolveCacheTask;
    const cacheTask = new Promise((resolve) => {
      resolveCacheTask = resolve;
    });
    event.waitUntil(cacheTask);

    const netPromise = fetch(event.request).then(
      (res) => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const clone = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, clone))
            .catch(() => {})
            .finally(() => resolveCacheTask());
        } else {
          resolveCacheTask();
        }
        return res;
      },
      (err) => {
        resolveCacheTask();
        throw err;
      }
    );
    netPromise.catch(() => {});

    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return netPromise.catch(() => new Response('', { status: 503 }));
      })
    );
  }
});
