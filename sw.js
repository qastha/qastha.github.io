/* Qastha service worker — current shell first, offline fallback second.
   Rule: a navigation is always answered from the network, so the first open
   after a publish is the new build. Cached copies are only a fallback. */
const STAMP = '20261221211000';
const V = 'qastha-' + (STAMP.charAt(0) === '_' ? 'dev' : STAMP);

const SHELL = [
  '/index.html',
  '/hero.jpg',
  '/hero-m.jpg',  '/assets/v3.css',
  '/assets/home3.js',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/manifest.json'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(V).then(c =>
      Promise.all(SHELL.map(u =>
        c.add(new Request(u, { cache: 'reload' })).catch(() => null)
      ))
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
    /* open pages learn the live build here, so an in-use app can swap quietly */
    const cs = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    cs.forEach(c => { try { c.postMessage({ type: 'qastha-build', build: STAMP }); } catch (err) {} });
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'qastha-which' && e.source) {
    e.source.postMessage({ type: 'qastha-build', build: STAMP });
  }
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // fonts and the API go to the network

  /* the page shell: network first, always. Never cache-first. */
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(new Request(req, { cache: 'reload' }));
        caches.open(V).then(c => c.put('/index.html', fresh.clone())).catch(() => {});
        return fresh;
      } catch (err) {
        const hit = (await caches.match('/index.html')) || (await caches.match('/'));
        return hit || Response.error();
      }
    })());
    return;
  }

  /* assets: fast from cache, revalidated in the background on every open.
     Asset URLs carry ?v=<build> so a new build is a cache miss, never stale. */
  e.respondWith((async () => {
    const cached = await caches.match(req);
    const net = fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') {
        caches.open(V).then(c => c.put(req, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => null);
    if (cached) {
      if (e.waitUntil) e.waitUntil(net);
      return cached;
    }
    const res = await net;
    return res || Response.error();
  })());
});
