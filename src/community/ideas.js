// Topics that members suggest for a coming film: the list, the vote and the form. On the server a suggestion is a discussion with a state (backend: posts.idea), and a like on it is a vote.
import { T, h, nf, press, toast, err, lang } from './core.js';
import { link } from './parts.js';
export const FILM = /^[a-z0-9-]{2,80}$/;
export function voteButton(api, me, row, gate) {
  const t = T().idea, n = h('b', {}), w = h('span', {}), b = h('button', { type: 'button', class: 'btn vote' }, w, n), draw = () => { w.textContent = row.liked ? t.voted : t.vote; n.textContent = row.likes ? nf(row.likes) : ''; b.setAttribute('aria-label', `${row.liked ? t.voted : t.vote}. ${t.votes}: ${nf(row.likes)}`); b.setAttribute('aria-pressed', String(!!row.liked)); }; draw();
  b.onclick = async () => { if (!me?.profile) return gate(); const on = !row.liked; row.liked = on; row.likes += on ? 1 : -1; draw(); try { await api.like({ post: row.id }, on); } catch (x) { row.liked = !on; row.likes += on ? -1 : 1; draw(); toast(err(x)); } }; return b;
}
export const stateMark = (row) => { const w = T().idea.state[row.idea]; return w && h('b', { class: `state s-${row.idea}` }, w); };
export const filmLink = (row) => row.idea === 'out' && FILM.test(row.film ?? '') && h('p', { class: 'acts' }, h('a', { class: 'btn go', href: `${lang() === 'ar' ? '/ar' : ''}/films/${row.film}/` }, T().idea.watch));
export const intro = () => { const t = T().idea; return h('div', { class: 'ideasay' }, h('p', {}, t.say), h('p', { class: 'acts' }, h('a', { class: 'btn go', href: link('/suggest') }, t.add))); };
export const ideaNote = () => { const t = T().idea; return h('div', { class: 'rulesnote' }, h('h2', {}, t.h), h('p', {}, t.dek), h('a', { href: link('/ideas') }, t.add)); };
// The form. While the title is being typed, suggestions that share its words show under it, to vote for instead of asking twice.
export function form(api, { topics, go }) {
  const t = T(), w = t.idea, K = 'aflaak-idea'; let top = null, turn = 0, wait; const kept = (() => { try { return JSON.parse(sessionStorage.getItem(K)) ?? {}; } catch { return {}; } })(); if (topics.includes(kept.top)) top = kept.top;
  const title = h('input', { maxlength: 140, required: true, minlength: 5, dir: 'auto', placeholder: w.titlePh, value: kept.title ?? '' }), why = h('textarea', { rows: 5, maxlength: 4000, required: true, dir: 'auto', placeholder: w.whyPh, value: kept.why ?? '' }), src = h('input', { maxlength: 500, dir: 'auto', placeholder: w.srcPh, value: kept.src ?? '' }), near = h('div', { class: 'near', 'aria-live': 'polite' }), tops = h('div', { class: 'seg', role: 'group', 'aria-label': t.topic }), send = h('button', { class: 'btn go' }, w.send);
  const remember = () => { try { sessionStorage.setItem(K, JSON.stringify({ title: title.value, why: why.value, src: src.value, top })); } catch {} };
  const look = async () => { const mine = ++turn, q = title.value.trim(), l = q.length < 5 ? [] : await api.closeIdeas(q).catch(() => []); if (mine !== turn) return; near.replaceChildren(...(l.length ? [h('p', {}, w.near), h('ul', {}, l.map((x) => h('li', {}, h('a', { href: link(`/p/${x.id}`), dir: 'auto' }, x.title), h('small', {}, `${w.votes}: ${nf(x.likes)}`))))] : [])); };
  title.oninput = () => { remember(); clearTimeout(wait); wait = setTimeout(look, 450); }; why.oninput = src.oninput = remember;
  const draw = () => tops.replaceChildren(...topics.map((k) => h('button', { type: 'button', 'aria-pressed': String(k === top), onclick: () => { top = k; remember(); draw(); } }, t.topics[k]))); draw(); if (title.value) look();
  return h('form', { class: 'sheet', onsubmit: press(send, async () => { if (!top) { tops.scrollIntoView({ block: 'center' }); throw new Error('bad_topic'); } const s = src.value.trim(), r = await api.addIdea({ topic: top, title: title.value, body: why.value.trim() + (s ? `\n\n${w.srcWord}: ${s}` : ''), lang: lang() }); sessionStorage.removeItem(K); toast(r.status === 'held' ? t.heldPost : w.thanks); go(`/p/${r.id}`); }) },
    h('h1', {}, w.add), h('p', { class: 'note' }, w.say), h('label', {}, w.title, title), near, h('label', {}, w.why, why), h('label', {}, w.src, src), h('fieldset', {}, h('legend', {}, t.topic), tops), h('p', { class: 'problem', role: 'alert' }), h('p', { class: 'acts' }, send, h('a', { class: 'btn', href: link('/ideas') }, t.cancel)));
}
