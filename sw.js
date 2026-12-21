const CACHE_NAME = 'eve-matcha-master-v19';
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Never cache API routes or external REST traffic
  if (url.pathname.startsWith('/api/') || url.hostname.endsWith('.supabase.co') || url.pathname.includes('/rest/v1/')) {
    return;
  }

  // Same-origin app assets: Network-first with cache fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => {
            if (cached) return cached;
            if (event.request.mode === 'navigate') {
              return caches.match('/index.html').then((shell) => shell || new Response('', { status: 503 }));
            }
            return new Response('', { status: 503 });
          })
        )
    );
    return;
  }

  // Trusted static CDNs (Tailwind, Chart.js, Lucide, Google Fonts): Stale-while-revalidate for offline PWA
  if (STATIC_CDN_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const netPromise = fetch(event.request)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 503 }));
        return cached || netPromise;
      })
    );
  }
});
