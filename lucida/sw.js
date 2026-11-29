// Service worker: guarda la app en caché para que funcione sin conexión.
const CACHE = "lucida-v1";
const ARCHIVOS = [
  "./", "index.html", "manifest.webmanifest", "css/estilos.css",
  "js/app.js", "js/games.js", "js/data.js",
  "icono.svg", "icono-180.png", "icono-192.png", "icono-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
// Red primero (para recibir actualizaciones) y caché si no hay conexión.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
