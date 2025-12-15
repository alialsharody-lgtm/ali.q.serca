// ==============================================
// Service Worker
// خدمة العمل للعمل Offline
// ==============================================

const CACHE_NAME = 'services-calculator-v1';
const urlsToCache = [
    './',
    './index.html',
    './dashboard.html',
    './cost_calculator.html',
    './projections.html',
    './map.html',
    './advisor.html',
    './comparison.html',
    './css/styles.css',
    './js/app.js',
    './js/sharing.js',
    './js/storage.js',
    './js/pwa-install.js',
    './js/cost.js',
    './js/projections.js',
    './js/map.js',
    './js/advisor.js',
    './js/compare.js',
    './js/i18n.js',
    './js/theme.js',
    './lib/xlsx.full.min.js',
    './lib/qrcode.min.js',
    './images/icon-192.png',
    './images/icon-512.png',
    './manifest.json',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Caching app shell');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('[Service Worker] Installation complete');
                return self.skipWaiting();
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activating...');

    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('[Service Worker] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activation complete');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Cache hit - return response
                if (response) {
                    console.log('[Service Worker] Serving from cache:', event.request.url);
                    return response;
                }

                // Clone the request
                const fetchRequest = event.request.clone();

                return fetch(fetchRequest)
                    .then((response) => {
                        // Check if valid response
                        if (!response || response.status !== 200 || response.type === 'basic') {
                            return response;
                        }

                        // Clone the response
                        const responseToCache = response.clone();

                        // Cache the new resource
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    })
                    .catch((error) => {
                        console.log('[Service Worker] Fetch failed:', error);

                        // Return a custom offline page if available
                        return caches.match('./index.html');
                    });
            })
    );
});

// Background sync (when back online)
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Background sync:', event.tag);

    if (event.tag === 'sync-reports') {
        event.waitUntil(syncReports());
    }
});

// Sync function
async function syncReports() {
    console.log('[Service Worker] Syncing reports...');
    // Add your sync logic here
}

// Push notifications (future feature)
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push received:', event);

    const options = {
        body: event.data ? event.data.text() : 'إشعار جديد',
        icon: './images/icon-192.png',
        badge: './images/icon-192.png',
        vibrate: [200, 100, 200]
    };

    event.waitUntil(
        self.registration.showNotification('حاسبة الخدمات', options)
    );
});
