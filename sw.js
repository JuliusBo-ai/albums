const CACHE = 'albums-v11';
const FONTS = ['cormorant-garamond-latin-400-normal','cormorant-garamond-latin-500-normal','cormorant-garamond-latin-400-italic',
  'playfair-display-latin-400-normal','playfair-display-latin-400-italic','eb-garamond-latin-400-normal','eb-garamond-latin-400-italic',
  'jost-latin-300-normal','jost-latin-400-normal','inter-latin-300-normal','inter-latin-400-normal','inter-latin-500-normal',
  'caveat-latin-400-normal','josefin-sans-latin-300-normal'].map(f => './fonts/' + f + '.woff2');
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-512.png', './apple-touch-icon.png', ...FONTS];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // newest version when online, cached copy when offline
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res;
    }).catch(() => caches.match('./index.html', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
