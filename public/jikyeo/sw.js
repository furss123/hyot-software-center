'use strict';
// 지켜 휴대폰 알림. PC가 보낸 알림을 띄우고, 누르면 그 영상을 연다. 화면을 저장해 두지는 않는다(항상 새로 받음).
const BASE = new URL('./', self.location.href).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data.json(); } catch { /* 빈 알림 */ }
  const d = new Date(m.at || Date.now());
  const at = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const name = String(m.name || '지켜').slice(0, 40);
  const text = {
    motion: ['움직임이 잡혔습니다', `${at} · ${name}${m.more ? ` · 그사이 ${m.more}번 더` : ''}`],
    camera: ['카메라가 끊겼습니다', `${at} · ${name} · 지키는 중에 카메라 연결이 끊겼습니다`],
    test: ['알림이 잘 옵니다', `${name}에서 보낸 시험 알림입니다`],
  }[m.kind] || ['지켜', name];
  e.waitUntil(self.registration.showNotification(text[0], {
    body: text[1], icon: `${BASE}icon-192.png`, badge: `${BASE}badge.png`, tag: `jikyeo-${m.pc || ''}-${m.kind || ''}`, renotify: true, timestamp: d.getTime(),
    data: { pc: String(m.pc || ''), id: m.kind === 'motion' ? String(m.id || '') : '' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const { pc, id } = e.notification.data || {};
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = list.find((c) => c.url.startsWith(BASE));
    if (w) { await w.focus().catch(() => {}); w.postMessage({ t: 'open', pc, id }); return; }
    await self.clients.openWindow(`${BASE}#e=${encodeURIComponent(pc)}.${encodeURIComponent(id)}`);
  })());
});
