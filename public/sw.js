/* SCU Whole Health service worker: offline app shell. Bump VERSION when you deploy changes. */
const VERSION = 'scu-wh-2.1.0';
const SHELL = ['./', './index.html', './app.css', './config.js', './voice.js', './content.js', './core.js', './views.js', './study.js', './reflect.js', './main.js',
  './manifest.webmanifest', './brand/scu-horizontal-blue.png', './brand/scu-horizontal-white.png', './brand/scu-horizontal-tagline-blue.png', './brand/scu-stacked-blue.png', './brand/scu-stacked-white.png', './vendor/qrcode.js', './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './fonts/lato-400.woff2', './fonts/lato-400-italic.woff2', './fonts/lato-700.woff2', './fonts/lato-900.woff2', './fonts/newsreader.woff2', './fonts/newsreader-italic.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;
  const nav = req.mode === 'navigate';
  if (nav || url.pathname.endsWith('/config.js')) {
    const key = nav ? './index.html' : req;
    e.respondWith(fetch(req).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(key, copy)); } return r; })
      .catch(() => caches.match(key).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
