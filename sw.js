/* Lets the page open like an app, and open when there is no network. The network is always asked first, so a new result is never held
   back; the copy kept here is used only when the network does not answer. The typeface and the icons are kept once and used again. */
const KEEP = 'results-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const put = (key, r) => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(KEEP).then(c => c.put(key, copy)); } return r; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(x => put('./', x)).catch(() => caches.match('./').then(x => x || Response.error())));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || /icon-\d+\.png$|\.webmanifest$/.test(u.pathname)) e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => put(r, y))));
});
