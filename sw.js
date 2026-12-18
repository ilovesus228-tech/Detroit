/* Detroit: always retrieve the current HTML on navigation, without caching a previous build. */
'use strict';

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

const base = new URL('./', self.location.href);
const root = base.pathname;
const index = new URL('index.html', base).pathname;

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Keep the worker scoped to this site's HTML. Versioned assets use regular HTTP caching.
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      url.origin !== base.origin || ![root, index].includes(url.pathname)) return;

  event.respondWith((async () => {
    const fresh = new URL(url.href);
    fresh.searchParams.set('_detroit_fetch', Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    try {
      const response = await fetch(fresh.href, {cache:'no-store', credentials:'same-origin'});
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        // A synthesized response preserves the user's original visible navigation URL.
        const headers = new Headers(response.headers);
        headers.delete('content-encoding');
        headers.delete('content-length');
        return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
      }
    } catch (_) { /* If the network fails, try the ordinary navigation. */ }
    return fetch(request);
  })());
});
