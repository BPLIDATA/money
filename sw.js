const CACHE = "money-v21";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
const OPTIONAL_FILES = ["./config.js", "./watchlist.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES))
    .then(() => caches.open(CACHE).then(c => Promise.all(OPTIONAL_FILES.map(f => c.add(f).catch(() => null)))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // network-first: เปิดครั้งไหนก็ได้ของใหม่ ถ้าออฟไลน์ใช้ของที่แคชไว้
  e.respondWith(fetch(e.request,{cache:"no-store"}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
