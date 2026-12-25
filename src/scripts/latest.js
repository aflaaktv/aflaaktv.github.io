// The newest community posts on the home page, read with the same tools and under the same server rules as the community's own pages.
// Only posts that everyone may see are shown, and what people write enters the page as text only (h() in core.js).
import { built, pageOf } from '../community/built.js';
import { h, icon, nf, time, face, base } from '../community/core.js';
import { sight } from './views.js';
const SHOWN = 5;
const first = (p) => p.photos?.find((f) => f.stored === 'photos' && f.src);
const cut = (t, n = 150) => { t = t.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t; };
function tile(p, word, old) {
  const said = p.tr?.text ?? p, f = first(p), img = f && h('img', { class: 'ph', src: f.thumb ?? f.src, alt: f.alt ?? '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }); if (img) img.onerror = () => img.remove();
  const n = h('span', {}), eye = h('i', { class: 'n1' }, icon('eye'), n), show = (v) => { eye.hidden = !(v > 0); n.textContent = nf(v || 0); }; show(p.views);
  const text = h('span', { class: 'over' }, h('strong', { dir: 'auto', lang: p.tr?.lang }, cut(said.title || said.body || '')),
    h('span', { class: 'who1' }, face(p.author), h('bdi', {}, p.author?.name ?? 'AFLAAK'), ' ', h('i', {}, time(p.created_at)), ' ', p.replies > 0 && h('i', { class: 'n1', 'aria-label': `${word}: ${nf(p.replies)}` }, icon('talk'), nf(p.replies)), eye));
  // The same post in the same place keeps its picture; only what is written on it is renewed.
  if (old) { old.querySelector('.over').replaceWith(text); sight(old, p.id, show); return old; }
  const el = h('a', { class: `tile t-${p.topic}`, href: pageOf(p.id) ?? `${base()}#/p/${+p.id}` }, img, text);
  sight(el, p.id, show); return el;
}
export async function latest(el) {
  let box = el.querySelector('.mosaic'); const had = box ? [...box.children] : [];
  try {
    const { api } = typeof __TRIAL__ !== 'undefined' && __TRIAL__ ? await import('../community/demo.js') : await import('../community/api.js');
    // api.feed brings a translation into the page's language in p.tr when there is one (src/community/tr.js).
    const [list] = await Promise.all([api.feed({ tab: 'new' }), built()]), posts = list.filter((p) => p.status === 'live' && (p.title || p.body)).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, SHOWN);
    if (!posts.length) return box?.remove(); if (!box) { box = h('div'); el.append(box); }
    const same = had.length === posts.length && posts.every((p, i) => +had[i].dataset.id === +p.id), all = posts.map((p, i) => tile(p, el.dataset.comments, same && had[i]));
    box.className = `mosaic n${posts.length}`; if (!same) box.replaceChildren(...all);
  } catch {} // the posts the page came with stay
}
