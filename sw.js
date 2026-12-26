// Offline: jednou načtená mapa funguje i bez signálu. Mezipaměť má vlastní předponu, 3D aplikaci na stejné doméně se nesahá.
const VER = 'porosty-3', LIVE = /firestore\.googleapis|identitytoolkit|securetoken/;
const CORE = ['./', 'index.html', 'brana.js', 'standalone.js', 'config.js', 'v3d.js', 'data.json', 'manifest.webmanifest', 'icon-192.png', 'b/info.png', 'b/vys.png', 'b/koruny.png', 'b/por.jpg', 'b/rel.jpg', 'b/ort.jpg', 'b/drv.jpg'];
const KUSY = []; for (const l of ['por', 'ort', 'rel', 'drv']) for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) KUSY.push(`b/${l}_${r}_${c}.jpg`);
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(VER); await c.addAll(CORE); for (const u of KUSY) await c.add(u).catch(() => { }); self.skipWaiting() })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('porosty-') && k !== VER) await caches.delete(k); await self.clients.claim() })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || LIVE.test(u.href)) return;
  const moje = u.origin === location.origin; if (!moje && !/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|gstatic\.com|fonts\.googleapis\.com/.test(u.host)) return;
  e.respondWith((async () => {
    const c = await caches.open(VER), z = await c.match(q, { ignoreSearch: moje });
    if (z && (!moje || u.pathname.includes('/b/'))) return z;
    try { const r = await fetch(q, z ? { signal: AbortSignal.timeout(4000) } : {}); if (r.ok || r.type === 'opaque') c.put(q, r.clone()); return r } catch { return z || Response.error() }
  })());
});
