/* Phone alerts only. It keeps no copy of the app and touches no page loads, so
   it can never serve an old version. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* still show something: iPhones require it */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Gesk', {
    body: d.body || 'Open the app.',
    icon: 'icon.png',
    data: { open: d.open || '' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const open = (e.notification.data && e.notification.data.open) || '';
  e.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const p of pages) {
      if ('focus' in p) { p.postMessage({ open }); return p.focus(); }
    }
    return self.clients.openWindow(open ? './#' + open : './');
  })());
});
