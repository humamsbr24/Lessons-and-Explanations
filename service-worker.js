/* ELECTROFIX Offline-First Service Worker (GitHub Pages compatible relative paths) */
const CORE_CACHE = 'electrofix-core-v10';
const MEDIA_CACHE = 'electrofix-media-v4';
const FONT_CACHE = 'electrofix-fonts-v1';
const VENDOR_CACHE = 'electrofix-vendor-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon-maskable-512.png',
  './data/categories.js',
  './data/library-sections.js',
  './data/library/electronics.json',
  './data/library/google-microsoft.json',
  './data/library/windows.json',
  './data/library/servers.json',
  './data/library/dev.json',
  './data/library/ai.json',
  './data/components.js',
  './data/devices.js',
  './data/lessons.js',
  './data/faults.js',
  './data/tools.js',
  './data/glossary.js',
  './data/references.js',
  './data/learning-paths.js',
  './modules/utils.js',
  './modules/icons.js',
  './modules/storage.js',
  './modules/settings.js',
  './modules/navigation.js',
  './modules/dashboard.js',
  './modules/encyclopedia.js',
  './modules/components-library.js',
  './modules/devices-library.js',
  './modules/diagnostics.js',
  './modules/calculators.js',
  './modules/interactive-lab.js',
  './modules/schematics.js',
  './modules/academy.js',
  './modules/library.js',
  './modules/library-manager.js',
  './modules/document-manager.js',
  './modules/library-search.js',
  './modules/reading-progress.js',
  './modules/thumbnails.js',
  './modules/pdf-viewer.js',
  './modules/search.js',
  './modules/glossary.js',
  './modules/bookmarks.js',
  './modules/notes.js',
  './modules/progress.js',
  './modules/tools-center.js',
  './modules/learning-center.js',
  './modules/ai-center.js'
];

const VENDOR_ASSETS = [
  './vendor/pdfjs/pdf.min.mjs',
  './vendor/pdfjs/pdf.worker.min.mjs'
];

const MEDIA_PACK_ASSETS = [
  './assets/images/hero-workbench.jpg',
  './assets/images/pcb-mosfet.jpg',
  './assets/images/smps-board.jpg',
  './assets/images/lab-instruments.jpg',
  './assets/images/battery-bms.jpg',
  './assets/images/microscope-smd.jpg',
  './assets/images/passive-components-kit.jpg',
  './assets/images/multimeter-diode-test.jpg',
  './assets/images/dcdc-buck-module.jpg',
  './assets/images/tv-led-backlight-repair.jpg',
  './assets/images/ups-inverter-board.jpg',
  './assets/images/audio-amp-pcb.jpg',
  './assets/images/cmp-resistors.jpg',
  './assets/images/cmp-capacitors.jpg',
  './assets/images/cmp-inductors.jpg',
  './assets/images/cmp-diodes-leds.jpg',
  './assets/images/cmp-transistors.jpg',
  './assets/images/cmp-thyristors-relays.jpg',
  './assets/images/cmp-transformers-opto.jpg',
  './assets/images/cmp-ics-regulators.jpg',
  './assets/images/cmp-mcu-memory.jpg',
  './assets/images/cmp-sensors.jpg',
  './assets/images/cmp-caps-fault-comparison.jpg',
  './assets/images/repair-hotair-rework.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CORE_CACHE).then((cache) =>
        Promise.all(
          CORE_ASSETS.map((url) =>
            fetch(new Request(url, { cache: 'reload' })).then((res) => {
              if (!res.ok) throw new Error(`Precache failed: ${url} (${res.status})`);
              return cache.put(url, res);
            })
          )
        )
      ),
      caches.open(VENDOR_CACHE).then((cache) =>
        Promise.allSettled(
          VENDOR_ASSETS.map((url) =>
            fetch(new Request(url, { cache: 'reload' })).then((res) => {
              if (res.ok) return cache.put(url, res);
            })
          )
        )
      )
    ])
    // Do NOT call self.skipWaiting() automatically here so active tabs never load mixed-version ES modules.
    // Activation happens cleanly on next tab cycle or when the user clicks "Update Now" (SKIP_WAITING message).
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([CORE_CACHE, MEDIA_CACHE, FONT_CACHE, VENDOR_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // External fonts: cache-first
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res.ok || res.type === 'opaque') {
            cache.put(req, res.clone());
          }
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin || url.pathname.endsWith('.zip')) return;

  // Self-hosted PDF.js vendor assets: cache-first
  if (url.pathname.includes('/vendor/')) {
    event.respondWith(
      caches.open(VENDOR_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // Media assets (including WebP library pages cached on-demand): cache-first
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // App shell & navigation: network-first, strictly scoped to CORE_CACHE
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CORE_CACHE).then(async (cache) => {
        try {
          const fresh = await fetch(req);
          if (fresh.ok) {
            cache.put('./index.html', fresh.clone());
          }
          return fresh;
        } catch {
          return (await cache.match(req)) || (await cache.match('./index.html')) || Response.error();
        }
      })
    );
    return;
  }

  // Same-origin core modules/styles/data: network-first scoped strictly to CORE_CACHE
  // Prevents serving stale modules from lingering older cache versions while keeping offline fallback intact.
  event.respondWith(
    caches.open(CORE_CACHE).then(async (cache) => {
      try {
        const res = await fetch(req);
        if (res.ok) {
          cache.put(req, res.clone());
        }
        return res;
      } catch {
        return (await cache.match(req)) || Response.error();
      }
    })
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CACHE_MEDIA_PACK') {
    event.waitUntil(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        let cachedCount = 0;
        for (const asset of MEDIA_PACK_ASSETS) {
          try {
            const res = await fetch(asset);
            if (res.ok) {
              await cache.put(asset, res);
              cachedCount++;
            }
          } catch {
            // Skip unreachable asset
          }
        }
        if (port) port.postMessage({ ok: true, count: cachedCount, total: MEDIA_PACK_ASSETS.length });
      })
    );
    return;
  }

  if (data.type === 'GET_CACHE_STATS') {
    event.waitUntil(
      (async () => {
        const core = await caches.open(CORE_CACHE);
        const media = await caches.open(MEDIA_CACHE);
        const font = await caches.open(FONT_CACHE);
        const vendor = await caches.open(VENDOR_CACHE);
        const coreKeys = await core.keys();
        const mediaKeys = await media.keys();
        const fontKeys = await font.keys();
        const vendorKeys = await vendor.keys();
        if (port) {
          port.postMessage({
            coreCount: coreKeys.length + vendorKeys.length,
            mediaCount: mediaKeys.length,
            fontCount: fontKeys.length,
            version: CORE_CACHE
          });
        }
      })()
    );
    return;
  }

  if (data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then(async (keys) => {
        await Promise.all(keys.map((k) => caches.delete(k)));
        if (port) port.postMessage({ ok: true });
      })
    );
  }
});
