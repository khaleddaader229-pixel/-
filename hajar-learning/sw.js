/* Hajar cache-killer v20261229-8: force phones stuck on the old cached
   version to drop every cache, unregister, and reload fresh content. */
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: "window" }); })
      .then(function (cs) {
        cs.forEach(function (c) {
          var u = new URL(c.url);
          u.searchParams.set("fresh", "20261229-8");
          c.navigate(u.toString());
        });
      })
  );
});
