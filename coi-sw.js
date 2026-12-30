/* LOCAL TRANSCRIBE COOP/COEP helper for GitHub Pages project sites.
 * Deploy this file in the same directory as index.html.
 * COEP credentialless is used to reduce breakage for cross-origin no-cors
 * resources. Cross-origin module scripts and fetch() still require CORS.
 */
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (/iPad|iPhone|iPod/.test(self.navigator.userAgent) || (/Macintosh/.test(self.navigator.userAgent) && /Mobile/.test(self.navigator.userAgent))) return;
  if (request.mode !== 'navigate' && !['worker', 'sharedworker'].includes(request.destination)) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const response = await fetch(request);
    if (response.type === 'opaqueredirect' || response.type === 'opaque' || response.status === 0) return response;
    const headers = new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = new URL('./', self.registration.scope).href;
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const client = windows.find(c => c.url.startsWith(url));
    if(client) return client.focus();
    return self.clients.openWindow(url);
  })());
});
