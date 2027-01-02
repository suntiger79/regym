var CACHE = "regym-v6";
var SHELL = ["./", "index.html", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL) }).then(function () { return self.skipWaiting() }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.url.indexOf(self.location.origin) !== 0) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req.url, { cache: "no-store" }).then(function (res) {
        var cp = res.clone();
        caches.open(CACHE).then(function (c) { c.put("./", cp) });
        return res;
      }).catch(function () { return caches.match("./") })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var cp = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, cp) });
        return res;
      });
    })
  );
});