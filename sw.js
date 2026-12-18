// A ogni modifica dell'app aumentare COPIA, altrimenti il telefono tiene la versione vecchia.
const COPIA = 'animaletto-v1';
const FILE = [
  './', 'index.html', 'style.css?v=1', 'dati.js?v=1', 'pet.js?v=1', 'app.js?v=1',
  'manifest.json', 'icona-192.png', 'icona-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(COPIA).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(chiavi => Promise.all(chiavi.filter(k => k !== COPIA).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(risp => {
      if (risp.ok && new URL(e.request.url).origin === location.origin) {
        const copia = risp.clone();
        caches.open(COPIA).then(c => c.put(e.request, copia));
      }
      return risp;
    }).catch(() => caches.match('index.html')))
  );
});
