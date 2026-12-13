// Injected by vite-plugin-pwa, or by the local build when the plugin isn't installed.
const manifest = [{"url":"apple-touch-icon.png","revision":"46215a999347ae9e"},{"url":"icon-192.png","revision":"79cbc92be8af1858"},{"url":"icon-512.png","revision":"0602969003f7a2f4"},{"url":"icon.svg","revision":"ebb087cce49e4f56"},{"url":"index.html","revision":"3e4ffa9003792640"},{"url":"manifest.webmanifest","revision":"bb90a1fe3d0d7089"},{"url":"assets/index-C60Uj9Up.css","revision":"3c370d88e71a4900"},{"url":"assets/index-CdUNCpax.js","revision":"97504175f4dd01c4"}]
const prefix = 'gym-tracker-static-' + self.registration.scope + '-'
const key = prefix + manifest.map((x) => x.revision || x.url).join('.')
const root = self.registration.scope
const urls = [...new Set(manifest.map((x) => new URL(x.url, root).href))]
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(key).then((cache) => cache.addAll(urls))),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== key) await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(root)) return
  const target = req.mode === 'navigate' ? new URL('index.html', root).href : req.url
  if (!urls.includes(target)) return
  // Only hashed or listed app assets are eligible. Vite preview varies CORS headers by Origin.
  event.respondWith(
    caches
      .open(key)
      .then(async (cache) => (await cache.match(target, { ignoreVary: true })) || fetch(req)),
  )
})
