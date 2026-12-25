// Notifications on this device about replies: only after the member pressed the button for it, never on arrival. The browser keeps the address of the device, the server a copy (backend: app.push_subs).
import { T, h, icon, press, toast, lang } from './core.js';
const NO = 'aflaak-bell', can = () => 'serviceWorker' in navigator && 'PushManager' in globalThis && 'Notification' in globalThis;
// An iPhone or iPad only offers them to a site that stands on its Home Screen.
const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const now = async () => { try { return can() ? (await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()) ?? null : null; } catch { return null; } };
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function on(api, key) {
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('bell'); // asked first, while the press is still fresh
  await navigator.serviceWorker.register('/sw.js'); const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
  if (s && s.options?.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(s.options.applicationServerKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== key) { await s.unsubscribe(); s = null; }
  s ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }); const k = s.toJSON().keys;
  try { await api.setPush(s.endpoint, k.p256dh, k.auth, lang()); } catch (x) { await s.unsubscribe().catch(() => {}); throw x; }
}
// Signing out or deleting the account ends them on this device, so that the next person to use it hears nothing.
export async function hush(api) { const s = await now(); if (s) { await api.dropPush(s.endpoint).catch(() => {}); await s.unsubscribe().catch(() => {}); } }
// The button, for the settings (always) and for after a member's own words (`offer`: only where it is off, and never again after a no).
export async function bell(api, offer = false) {
  const t = T(), key = await api.pushKey().catch(() => ''), kept = () => { try { return localStorage.getItem(NO); } catch { return null; } }; if (!key || (!can() && !apple())) return null;
  if (offer && (kept() || (can() && Notification.permission === 'denied') || (await now()))) return null;
  const box = h('div', { class: offer ? 'offer' : 'bell' }), draw = async (said) => {
    if (!can()) return box.replaceChildren(h('p', { class: 'note' }, t.tellPhone), offer ? shut() : '');
    const s = await now(), b = h('button', { type: 'button', class: s ? 'btn' : 'btn go' }, !s && icon('bell'), s ? t.tellOff : t.tellMe);
    b.onclick = press(b, async () => { if (s) { await hush(api); toast(t.saved); return draw(); } try { await on(api, key); } catch (x) { if (['bell', 'NotAllowedError', 'AbortError'].includes(x.message) || ['NotAllowedError', 'AbortError', 'InvalidStateError'].includes(x.name)) return draw(t.tellNo); throw x; } toast(t.tellOn); if (offer) box.remove(); else draw(); });
    box.replaceChildren(...[h('p', { class: 'acts' }, b, offer && shut()), said && h('p', { class: 'problem', role: 'alert' }, said)].filter(Boolean));
  }, shut = () => h('button', { type: 'button', class: 'ic', 'aria-label': t.cancel, onclick: () => { try { localStorage.setItem(NO, 'no'); } catch {} box.remove(); } }, icon('x'));
  await draw(); return box;
}
