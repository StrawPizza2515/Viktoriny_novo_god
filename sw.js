// Сначала берём из интернета, а без связи — из сохранённой копии
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range') || /wikidata|ipify/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open('ny').then(c => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request)));
});
