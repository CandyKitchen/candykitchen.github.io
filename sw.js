// Candy Kitchen ჩექლისტი: ფონური ფაილი ტელეფონზე შეტყობინებებისთვის.
// არაფერს ინახავს და გვერდებს არ ცვლის: მხოლოდ შეტყობინებას აჩვენებს და დაჭერისას აპს ხსნის.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Candy Kitchen', {
    body: d.body || 'ახალი განცხადება',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'ann',
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: d.url || './?tab=ann' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './?tab=ann', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.postMessage({ type: 'open', tab: new URL(url).searchParams.get('tab') || 'ann' }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
