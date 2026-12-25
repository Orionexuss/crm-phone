// The phone app's service worker: keeps the app's own files so it opens without internet. Network first (a new
// version is picked up at once when online), the saved copy when offline. Never the data or the cloud database.
const CACHE = 'crm-app-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone()
          void caches.open(CACHE).then((c) => c.put(e.request, copy))
        }
        return r
      })
      .catch(() => caches.match(e.request).then((r) => r ?? caches.match('./')))
  )
})
