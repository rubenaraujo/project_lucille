const V = 'lucille-v19';
const PRECACHE = ['./', 'favs', 'data', 's.css', 'app.js', 'chords.js', 'staff.js', 'icon.svg', 'logo.svg', 'mark.png', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest',
  'fonts/geist-latin-wght-normal.woff2', 'fonts/geist-latin-ext-wght-normal.woff2', 'fonts/geist-mono-latin-wght-normal.woff2', 'fonts/instrument-serif-latin-400-normal.woff2', 'fonts/instrument-serif-latin-400-italic.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(PRECACHE.map(u => new URL(u, self.registration.scope).href))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// network first (the local server is fast and always fresh), cache as offline fallback
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return;
  e.respondWith((async () => {
    const cache = await caches.open(V);
    try {
      const res = await fetch(r);
      if (res.ok && !u.pathname.includes('/api/')) cache.put(r, res.clone());
      return res;
    } catch {
      const hit = await cache.match(r, { ignoreSearch: false });
      if (hit) return hit;
      if (r.mode === 'navigate') {
        const pt = /^pt/i.test(navigator.language);
        const [msg, fav, retry] = pt ? ['Sem ligação. Esta página não foi guardada offline.', 'Favoritos', 'Tentar de novo'] : ['You are offline. This page was not saved.', 'Favorites', 'Try again'];
        return new Response(`<!doctype html><html lang="${pt ? 'pt' : 'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><base href="${self.registration.scope}"><link rel="stylesheet" href="s.css"><body><main><div class="errbox"><div><p class="err">${msg}</p><p class="actions"><a class="btn" href="">${retry}</a><a class="btn" href="favs">${fav}</a></p></div></div></main></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      return new Response('{"artists":[],"songs":[]}', { status: 503, headers: { 'Content-Type': 'application/json' } });
    }
  })());
});
