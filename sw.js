// My Day: shows the hourly reminder and opens the app on Check-in when tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Time to check in 🌿', {
    body: d.body || '',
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

/* open without internet: the newest page when online, the copy kept on the phone when the internet is slow or off */
const SHELL = 'myday-shell', FONTS = /^fonts\.(googleapis|gstatic)\.com$/;
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-180.png'].map(u => new Request(u, { cache: 'reload' }))))));
const keep = (key, r) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(SHELL).then(x => x.put(key, c)).catch(() => {}); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), home = new URL('./', self.registration.scope).href;
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && (u.origin + u.pathname === home || u.origin + u.pathname === home + 'index.html')) {
    const old = () => caches.match(home), net = fetch(e.request).then(r => keep(home, r));
    if (e.request.mode !== 'navigate') return e.respondWith(net);
    const slow = new Promise(ok => setTimeout(ok, 3500)).then(old).then(r => r || net);
    e.respondWith(Promise.race([net, slow]).catch(() => old().then(r => r || Response.error())));
  } else if (FONTS.test(u.host) || (u.origin === location.origin && /\.(png|webmanifest)$/.test(u.pathname))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => keep(e.request, n))));
  }
});
