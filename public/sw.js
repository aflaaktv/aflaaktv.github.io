// Shows a member's notifications on their phone or computer, when they asked for them (src/community/bell.js). It keeps no pages and no pictures, and sees nothing of what the browser loads.
const EN = { mention: 'mentioned you', quote: 'quoted your post', best: 'chose your answer as the best', comment: 'commented on your post', reply: 'replied to your comment' };
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let m = {}; try { m = e.data.json(); } catch {} const l = /^[a-zA-Z-]{2,8}$/.test(m.l) ? m.l : 'en', root = l === 'en' ? '' : `/${l}`, full = l === 'ar' ? '/ar' : '', id = Number.isInteger(m.p) ? m.p : 0, page = /^((films|news|articles)\/[a-z0-9-]{1,90}|guess\/\d{1,5})$/.test(m.g) ? m.g : '';
  let w = EN; try { const r = await fetch(`/community/words/${l}.json`, { signal: AbortSignal.timeout(5000) }); if (r.ok) w = { ...EN, ...(await r.json()).n }; } catch {}
  const to = id ? `${root}/community/#/p/${id}` : page.startsWith('guess/') ? `${root}/guess/#${page.slice(6)}` : page ? `${page.startsWith('films/') ? root : full}/${page}/#comments` : `${root}/community/#/notices`;
  await self.registration.showNotification('AFLAAK', { body: `${String(m.w ?? '')}${l === 'ar' ? ': ' : /^(ja|ko)$/.test(l) ? '' : ' '}${w[m.k] ?? w.reply}${m.n > 1 ? ` (+${m.n - 1})` : ''}`.trim(), icon: '/media/icon-192.png', tag: 'aflaak', renotify: true, lang: l, dir: ['ar', 'he', 'fa'].includes(l) ? 'rtl' : 'auto', data: m.n > 1 ? `${root}/community/#/notices` : to });
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil((async () => {
  const to = new URL(e.notification.data || '/community/', self.location.origin).href, open = (await self.clients.matchAll({ type: 'window' })).find((c) => new URL(c.url).pathname === new URL(to).pathname);
  if (open) { try { await open.navigate(to); return await open.focus(); } catch {} } return self.clients.openWindow(to);
})()); });
