const CACHE_NAME = "zk-fits-owner-shell-v2";
const SHELL = ["/admin.html", "/admin-app.webmanifest", "/assets/admin.css", "/assets/admin.js", "/assets/premium-motion.css", "/assets/premium-motion.js", "/icon-192.png", "/favicon-48.png", "/favicon-128.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match("/admin.html")));
    return;
  }
  if (SHELL.includes(url.pathname)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/admin.html#orders", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients => {
    for (const client of clients) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) {
        client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});


// Receive server-sent Web Push when the Owner App is closed.
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch { payload = { body: event.data ? event.data.text() : "You have a new order." }; }

  const title = payload.title || "New ZK FITS order!";
  const options = {
    body: payload.body || "A new order has been placed.",
    icon: "/icon-192.png",
    badge: "/favicon-48.png",
    tag: payload.tag || "zkfits-owner-alert",
    data: { url: payload.url || "/admin.html#orders" },
    renotify: true
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
