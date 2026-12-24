var CACHE_NAME = "fitlife-v2";
var ASSETS = [
  "./", "./index.html", "./about.html", "./tracker.html", "./assistant.html", "./portfolio.html", "./contact.html",
  "./css/style.css", "./js/theme-init.js", "./js/config.js", "./js/i18n.js", "./js/main.js",
  "./js/calculator.js", "./js/table.js", "./js/agent.js", "./js/chatbot.js", "./js/portfolio.js", "./js/contact.js",
  "./assets/icons/favicon.svg", "./assets/images/hero-fitness.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).catch(function () { return caches.match(event.request); }));
});
