// My Day: shows the hourly reminder and opens the app on Check-in when tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'My Day', {
    body: d.body || 'Time to check in 🌿',
    tag: 'myday-hourly',
    icon: 'icon-180.png'
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./#checkin', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if ('focus' in c) { c.postMessage('checkin'); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
