import { createHash } from "node:crypto";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Emits sw.js with the exact list of built files, so after the first visit the whole app
 * (test, simulators, route, saved items) works offline. Map tiles and external sites are not cached.
 */
function offlineServiceWorker() {
  return {
    name: "qadam-offline-sw",
    apply: "build",
    generateBundle(_, bundle) {
      // Precache what the app needs offline. Skipped (cached on first use instead): the large desktop
      // hero image and font subsets for alphabets the site does not use.
      const skip = /(karaganda-[\w-]+\.webp|manrope-(greek|vietnamese)[\w-]*\.woff2)$/;
      const files = Object.keys(bundle).filter((f) => !f.endsWith(".map") && !(skip.test(f) && !f.includes("karaganda-small")));
      // Unique list: Cache.addAll() rejects duplicate requests.
      const assets = [...new Set(["./", "./index.html", "./qadam.svg", "./manifest.webmanifest", ...files.map((f) => "./" + f)])];
      const version = createHash("sha256").update(assets.join("|")).digest("hex").slice(0, 12);
      const source = `// QADAM offline cache (generated at build time).
const CACHE = "qadam-${version}";
const ASSETS = ${JSON.stringify(assets)};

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
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

// base "./" keeps the build portable: it works from any sub-path or static host,
// exactly like the previously published version (HashRouter + relative assets).
export default defineConfig({
  base: "./",
  plugins: [react(), offlineServiceWorker()],
  build: {
    target: "es2020",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/leaflet")) return "map-vendor";
          if (id.includes("node_modules/lucide-react")) return "icons";
          if (id.includes("node_modules/react")) return "react";
        },
      },
    },
  },
});
