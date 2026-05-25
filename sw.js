const CACHE_NAME = 'gastos-pwa-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json'
];

// Evento de Instalación: Guarda los archivos locales en caché
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Evento Fetch: Intercepta peticiones para modo offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            // Si está en caché, lo devuelve directo
            if (cachedResponse) {
                return cachedResponse;
            }
            // Si no está (ej. Tailwind o Chart.js CDN), lo descarga y lo guarda en caché para la próxima
            return fetch(event.request).then(response => {
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    // Para CDNs (cors), los guardamos igualmente clonando la respuesta
                    let responseClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            });
        }).catch(() => {
            // Fallback en caso de que falle todo y no haya red
            console.log("Estás completamente offline.");
        })
    );
});