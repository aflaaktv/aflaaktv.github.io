// Small tools shared by the community pages and the comment box. Text from people only ever enters the page as text, never as HTML.
import { say, words } from './strings.js';
import { minutes } from './minutes.js';
export const lang = () => document.documentElement.lang || 'en';
export const T = () => say(lang());
export const err = (e) => T().e[e?.message] ?? T().e.try_again;
const SVG = 'http://www.w3.org/2000/svg';
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else if (k === 'value') el.value = v; else if (k === 'style') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k in el && !['list', 'form', 'type', 'width', 'height', 'role'].includes(k) && typeof v !== 'string') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false)); return el;
}
const P = { quote: 'M5 7h6v6c0 2.500-1.500 4-4 4.500M14 7h6v6c0 2.500-1.500 4-4 4.500', save: 'M6.500 4h11v16.500L12 16.500l-5.500 4z', check: 'M5 12.500l4.500 4.500L19 7', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', heart: 'M12 20.500C5.500 15.600 3 12.300 3 8.900 3 6.200 5.100 4 7.700 4c1.700 0 3.300.9 4.300 2.500C13 4.900 14.600 4 16.300 4 18.900 4 21 6.200 21 8.900c0 3.400-2.500 6.700-9 11.600z', talk: 'M4 5h16v11H11l-5 4v-4H4z', share: 'M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6', dots: 'M5.500 12h.01M12 12h.01M18.500 12h.01', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4', gear: 'M4 7h10m4 0h2M4 17h2m4 0h10M14 4.500v5M10 14.500v5', shield: 'M12 3l8 3v6c0 4.500-3.300 7.700-8 9-4.700-1.300-8-4.500-8-9V6z', photo: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9h.01', find: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500l5 5', pen: 'M4 20l1-4L16.500 4.500l3 3L8 19z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20.500c.7-4 3.700-6 7.500-6s6.800 2 7.500 6', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6L6 18' };
export function icon(name) { const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', `i i-${name}`); p.setAttribute('d', P[name]); s.append(p); return s; }
// @name inside a text leads to that member's page.
function names(t) { const out = []; let at = 0; for (const m of t.matchAll(/(^|[^A-Za-z0-9_@/.])@([A-Za-z0-9_]{3,20})(?![A-Za-z0-9_@]|\.[A-Za-z0-9])/g)) { const i = m.index + m[1].length; out.push(t.slice(at, i), h('a', { href: `${base()}#/u/${m[2].toLowerCase()}`, class: 'at', dir: 'ltr' }, '@' + m[2])); at = i + m[2].length + 1; } out.push(t.slice(at)); return out; }
// Addresses inside a text become links that pass on no trust; everything else stays plain text.
// With a film, a time such as 12:40 becomes a link that opens the film there.
export function text(t, film) {
  const out = [], plain = (x) => minutes(x, film).flatMap((m) => (typeof m === 'string' ? names(m) : [h('a', { href: m.url, class: 'min', rel: 'noopener', target: '_blank', dir: 'ltr' }, m.t)])); let at = 0;
  for (const m of t.matchAll(/https?:\/\/[^\s<>"'«»…]+[^\s<>"'«»….,;:!?؟،)\]]/g)) { out.push(...plain(t.slice(at, m.index))); let u; try { u = new URL(m[0]); } catch {} out.push(u && /^https?:$/.test(u.protocol) && !u.username ? h('a', { href: u.href, rel: 'nofollow ugc noopener noreferrer', target: '_blank', dir: 'ltr' }, u.hostname + (u.pathname + u.search).slice(0, 28) + ((u.pathname + u.search).length > 28 ? '…' : '')) : m[0]); at = m.index + m[0].length; }
  out.push(...plain(t.slice(at))); return out;
}
export const nf = (n) => new Intl.NumberFormat(lang() === 'ar' ? 'ar-u-nu-latn' : lang(), { notation: n > 9999 ? 'compact' : 'standard' }).format(n);
export const counted = (n) => { const c = T().count, k = new Intl.PluralRules(words[lang()] ? lang() : 'en').select(n); return (c[k] ?? c.other).replace('{n}', nf(n)); };
export function ago(d) { const s = (new Date(d) - Date.now()) / 1000, l = lang() === 'ar' ? 'ar-u-nu-latn' : lang(), f = new Intl.RelativeTimeFormat(l, { numeric: 'auto' }); for (const [u, n] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(s) >= n) return Math.abs(s) > 86400 * 20 ? new Date(d).toLocaleDateString(l, { day: 'numeric', month: 'short', year: 'numeric' }) : f.format(Math.round(s / n), u); return f.format(0, 'minute'); }
export const time = (d) => h('time', { datetime: d, title: new Date(d).toLocaleString(lang()) }, ago(d));
const HUES = ['#a9824a', '#7c8f6a', '#5f86a0', '#a5624a', '#8c6f9c', '#4f8f86', '#b08a35', '#94617a'];
export function face(p, size = '') {
  const hue = HUES[[...(p?.handle ?? '?')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % HUES.length], el = h('span', { class: `face ${size}`, style: { '--f': hue }, 'aria-hidden': 'true' }, [...(p?.name ?? '?').trim()][0]?.toUpperCase() ?? '?');
  if (p?.photo) { const i = h('img', { src: p.photo, alt: '', loading: 'lazy' }); i.onerror = () => i.remove(); el.append(i); } return el;
}
// The private preview has no addresses of its own, so it takes over this step.
export const leave = (u) => (globalThis.AFLAAK_GO ?? ((x) => { location.href = x; }))(u);
// Films, the community and "Write with us" have pages in every language of the site; news, articles, rules, terms and privacy in English and Arabic.
export const root = (l = lang()) => (l === 'en' ? '' : `/${l}`), full = () => root(lang() === 'ar' ? 'ar' : 'en');
export const base = () => `${root()}/community/`;
export function toast(t) { document.querySelector('.toast')?.remove(); const e = h('p', { class: 'toast', role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), 4200); }
export async function share(url, title) { try { if (navigator.share) return await navigator.share({ url, title }); await navigator.clipboard.writeText(url); toast(T().copied); } catch {} }
// Runs a press: the button rests while it works, and a failure is told in words next to it.
export function press(btn, f) { return async (e) => { e?.preventDefault?.(); if (btn.disabled) return; btn.disabled = true; btn.classList.add('busy'); const box = btn.closest('form')?.querySelector('.problem'); if (box) box.textContent = ''; try { await f(e); } catch (x) { if (box) box.textContent = err(x); else toast(err(x)); if (!T().e[x?.message]) console.error(x); } finally { btn.disabled = false; btn.classList.remove('busy'); } }; }
export function ask(title, body, yes, danger = true) { return new Promise((res) => { const t = T(), d = h('dialog', { class: 'ask' }, h('h2', {}, title), body && h('p', {}, body), h('p', { class: 'acts' }, h('button', { class: `btn ${danger ? 'danger' : 'go'}`, onclick: () => { res(true); d.close(); } }, yes), h('button', { class: 'btn', onclick: () => d.close() }, t.cancel))); d.addEventListener('close', () => { res(false); d.remove(); }); document.body.append(d); d.showModal(); }); }
// Asks for one line of text; null when the person changes their mind.
export function askText(title, label, yes) { return new Promise((res) => { const t = T(), i = h('input', { type: 'text', maxlength: 300, dir: 'auto', 'aria-label': label, placeholder: label }), d = h('dialog', { class: 'ask' }, h('form', { onsubmit: (e) => { e.preventDefault(); res(i.value); d.close(); } }, h('h2', {}, title), i, h('p', { class: 'acts' }, h('button', { class: 'btn danger' }, yes), h('button', { type: 'button', class: 'btn', onclick: () => d.close() }, t.cancel)))); d.addEventListener('close', () => { res(null); d.remove(); }); document.body.append(d); d.showModal(); }); }
