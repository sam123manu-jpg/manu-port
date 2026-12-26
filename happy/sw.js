/* Happember: only shows a notice from a friend. It keeps no pages and touches no requests */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let n = null; try { n = e.data.json().notification; } catch (x) {}
  if (!n || !n.title) return;
  const open = (await self.clients.matchAll({ type: 'window' })).filter(c => c.visibilityState === 'visible');
  if (open.length) { open.forEach(c => c.postMessage({ ntc: 1 })); if (!e.notification) return; }
  await self.registration.showNotification(n.title, { body: n.body, icon: 'img/icon-192.png', tag: n.tag, lang: n.lang, dir: n.dir, data: { to: n.navigate } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => {
  let to = self.registration.scope; try { const u = new URL(e.notification.data.to); if (u.origin === self.location.origin) to = u.href; } catch (x) {}
  const c = (await self.clients.matchAll({ type: 'window' }))[0];
  if (c) { c.postMessage({ ntc: 2 }); try { return await c.focus(); } catch (x) {} }
  return self.clients.openWindow(to);
})()); });
