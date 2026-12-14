// QADAM offline cache (generated at build time).
const CACHE = "qadam-41efa8eb9c77";
const ASSETS = ["./","./index.html","./qadam.svg","./manifest.webmanifest","./assets/index-DkU5kAdF.js","./assets/About-CrXYRA7p.js","./assets/Assessment-BC1XnQxQ.js","./assets/CareerIcon-B_TP-mS1.js","./assets/Compare-CjUgP3nc.js","./assets/ConsultLink-CpV9Dw18.js","./assets/DeleteData-D27-AA2p.js","./assets/Discover-D_nJHK2s.js","./assets/Future-Mky7K0bn.js","./assets/MapView-qV8XeXA3.js","./assets/Opportunities-PlTw6Krq.js","./assets/OpportunityCard-DLiYmJh2.js","./assets/OpportunityDetails-WC9YGvOA.js","./assets/Privacy-De0rw0DG.js","./assets/Professions-DvySkT7T.js","./assets/Progress-DRjqg9_V.js","./assets/Roadmap-B8FR-KJp.js","./assets/challenges-DowcfO58.js","./assets/icons-Y3cgCj2S.js","./assets/map-vendor-CbADq_2t.js","./assets/react-YDy4Tzw7.js","./assets/recommend-de9rHQUB.js","./assets/roadmap-SbA6fsbC.js","./assets/rolldown-runtime-Dl_DZoUm.js","./assets/simulations-LjRmd-B3.js","./assets/store-JMezYxZc.js","./assets/Assessment-BT7cxosT.css","./assets/OpportunityCard-Do0zXal1.css","./assets/Professions-BGgoJTsT.css","./assets/Progress-BFntmUKX.css","./assets/Roadmap-GxeMSUTS.css","./assets/index-C-ZBP2q7.css","./assets/karaganda-small-NKy75DvM.webp","./assets/manrope-cyrillic-wght-normal-DfGDO6bq-DfGDO6bq.woff2","./assets/manrope-latin-ext-wght-normal-C-cYlMBm-C-cYlMBm.woff2","./assets/manrope-latin-wght-normal-B6Sd7_ZV-B6Sd7_ZV.woff2","./assets/map-vendor-DJ6JAZ6c.css","./assets/steps-DcxoLXig-DcxoLXig.webp"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("qadam-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // map tiles and external sites: network only
  if (req.mode === "navigate") {
    // Fresh page when online, cached app when offline.
    event.respondWith(fetch(req).catch(() => caches.match("./index.html", { ignoreSearch: true })));
    return;
  }
  // Hashed build files never change: cache first, and keep anything fetched later (e.g. the hero image).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.pathname.includes("/assets/")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
