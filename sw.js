/* Service worker: deja la pecera funcionar sin internet */
const V = "pecera-v4", ARCH = ["./", "index.html", "css/style.css", "js/app.js", "js/datos.js", "img/tortuga1.webp", "img/tortuga2.webp", "img/tortuga3.webp", "img/tortuga4.webp", "img/manta.webp", "img/medusa.webp", "img/pezazul.webp", "img/caballito.webp", "img/globo.webp", "img/payaso.webp", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(ARCH)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method !== "GET") return; e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request))); });
