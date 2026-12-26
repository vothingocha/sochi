// Offline: keeps the program files only, never figures or sign-in addresses. The name changes with every new version.
const VERSION = "sochi-app-2980d610de", FILES = ["", "index.html", "calc.js", "store.js", "lock.js", "app.js", "onedrive.js", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => "./" + f))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("sochi-app-") && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), home = new URL("./", location.href).pathname;
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(home) || !FILES.includes(url.pathname.slice(home.length))) return;
  // Newest version first, the kept one after 6 seconds or without internet. Used without the query, which can hold a sign-in code.
  const at = url.origin + url.pathname;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), old = await c.match(at), net = fetch(at, { cache: "no-cache" }).then(r => { if (r.ok) c.put(at, r.clone()); return r; });
    if (!old) return net; net.catch(() => {});
    return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(() => r(old), 6000))]);
  })());
});
