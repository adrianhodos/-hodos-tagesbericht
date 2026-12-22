'use strict';
// Isolated test service worker. No fetch handler, caching or client.claim.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
const target = self.registration.scope;
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  if (!payload || typeof payload !== 'object') payload = {};
  const tag = typeof payload.tag === 'string' ? payload.tag : 'hodos-v7-work';
  const match = /^work-[0-9a-f-]+-(8|10|12)$/i.exec(tag);
  let body = typeof payload.body === 'string' ? payload.body : 'Hodos Tagesbericht';
  if (match) {
    const ro = payload.language === 'ro' || (payload.language !== 'de' && /tur[ăa]|\bore\b|verific/i.test(body));
    const h = match[1];
    body = ro ? `Ai atins ${h} ore nete de muncă (pauza salvată). Verifică timpul de muncă.` : `${h} Netto-Arbeitsstunden erreicht (gespeicherte Pause). Arbeitszeit prüfen.`;
  }
  event.waitUntil(self.registration.showNotification('Hodos Tagesbericht', {
    body, tag, icon: new URL('./icon.svg', target).href,
    data: {url: target}, renotify: false
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const found = windows.find(client => client.url === target);
    if (found) return found.focus();
    return self.clients.openWindow(target);
  })());
});
