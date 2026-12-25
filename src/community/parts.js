// Pieces used on several pages: comments, menus, reports.
import { T, h, icon, text, time, face, base, nf, share, toast, press, ask, err, counted, root, full, askText, leave } from './core.js';
import { translated } from './tr.js';
import { bell } from './bell.js';
export const link = (hash) => base() + '#' + hash;
export const byline = (p, extra) => { const t = T(); return h('span', { class: 'by' }, p ? h('a', { href: link(`/u/${p.handle}`), class: 'who' }, face(p), h('b', { dir: 'auto' }, p.name), p.role === 'mod' && h('i', { class: 'teamtag' }, t.team)) : h('span', { class: 'who' }, face(null), h('b', {}, t.newMember)), extra); };
export function menu(items) {
  const list = items.filter(Boolean); if (!list.length) return null; const t = T(), pop = h('div', { class: 'pop', hidden: true, role: 'menu' }, list.map(([w, f, danger]) => h('button', { type: 'button', role: 'menuitem', class: danger ? 'danger' : '', onclick: () => { pop.hidden = true; b.setAttribute('aria-expanded', 'false'); Promise.resolve(f()).catch((x) => toast(err(x))); } }, w)));
  const b = h('button', { type: 'button', class: 'act', 'aria-label': t.menu, 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: (e) => { e.stopPropagation(); const open = pop.hidden; document.querySelectorAll('.pop').forEach((x) => (x.hidden = true)); pop.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) pop.querySelector('button').focus(); } }, icon('dots'));
  return h('span', { class: 'menu', onkeydown: (e) => { if (e.key === 'Escape') { pop.hidden = true; b.focus(); } } }, b, pop);
}
document.addEventListener('click', () => document.querySelectorAll('.pop').forEach((x) => (x.hidden = true)));
// Whoever has no account uses the page for removals instead, with the address of the text filled in.
export const removalLink = (url) => `${root()}/community/remove/?link=${encodeURIComponent(url)}`;
export function reportBox(api, target) {
  const t = T(), d = h('dialog', { class: 'ask' }), note = h('textarea', { rows: 2, maxlength: 500, dir: 'auto', 'aria-label': t.reportNote, placeholder: t.reportNote }), go = h('button', { class: 'btn go' }, t.reportSend);
  const form = h('form', { onsubmit: press(go, async () => { const reason = new FormData(form).get('why'); await api.report({ ...target, reason, note: note.value }); d.close(); toast(t.reported); }) }, h('h2', {}, t.reportH), Object.entries(t.reasons).map(([k, w], i) => h('label', { class: 'pick' }, h('input', { type: 'radio', name: 'why', value: k, required: true, checked: i === 0 }), h('span', {}, w))), note, h('p', { class: 'problem', role: 'alert' }), h('p', { class: 'acts' }, go, h('button', { type: 'button', class: 'btn', onclick: () => d.close() }, t.cancel)));
  d.append(form); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
export function likeButton(api, me, row, target, gate) {
  const t = T(), n = h('span', {}), b = h('button', { type: 'button', class: 'act like', 'aria-label': t.like }, icon('heart'), n), draw = () => { n.textContent = row.likes ? nf(row.likes) : ''; b.setAttribute('aria-pressed', String(!!row.liked)); }; draw();
  b.onclick = async () => { if (!me?.profile) return gate(); const on = !row.liked; row.liked = on; row.likes += on ? 1 : -1; draw(); try { await api.like(target, on); } catch (x) { row.liked = !on; row.likes += on ? -1 : 1; draw(); toast(err(x)); } }; return b;
}
// The comments under a post, a film, a discovery or an article.
export async function comments(api, me, where, { locked = false, gate, best = null, pick = false, again }) {
  const t = T(), list = h('ol', { class: 'talks' }), more = h('p', {}), head = h('h2', {}, t.comments), rows = new Map(); let skip = 0, count = 0;
  const empty = h('p', { class: 'note' }, t.noComments), show = () => { empty.hidden = list.children.length > 0; head.textContent = count ? counted(count) : t.comments; };
  const form = (parent, done, to) => {
    const area = h('textarea', { rows: parent ? 2 : 3, maxlength: 2000, required: true, dir: 'auto', placeholder: t.commentPh, 'aria-label': parent ? t.reply : t.commentPh, value: to ? `@${to} ` : '' }), go = h('button', { class: 'btn go' }, t.send);
    const f = h('form', { class: 'write', onsubmit: press(go, async () => { const body = area.value.trim(); if (body.length < 2) throw new Error('empty'); const r = await api.addComment({ ...where, parent, body }); area.value = ''; add([{ id: r.id, parent, body, status: r.status, likes: 0, created_at: new Date().toISOString(), author: me.profile }], true); if (r.status !== 'live') toast(t.heldComment); done?.(); bell(api, true).then((b) => { if (b && !list.parentNode?.querySelector('.offer')) list.before(b); }); }) }, face(me.profile), h('div', {}, area, where.film && where.hint && h('p', { class: 'note' }, where.hint), h('p', { class: 'problem', role: 'alert' }), h('p', { class: 'acts' }, go, parent && h('button', { type: 'button', class: 'btn', onclick: () => done?.() }, t.cancel))));
    if (parent) setTimeout(() => area.focus()); return f;
  };
  const one = (c) => {
    const kids = h('ol', {}), chosen = best && c.id === best, own = me?.profile && c.author?.id === me.profile.id, slot = h('div', {}), said = h('div', {}, translated(c, (x, l) => h('p', { class: 'txt', dir: 'auto', lang: l }, text(x.body, where.film))));
    // The member's own comment turns into a field in its place, and back.
    const change = () => { const back = said.cloneNode(false), area = h('textarea', { rows: 3, maxlength: 2000, required: true, dir: 'auto', 'aria-label': t.edit, value: c.body }), go = h('button', { class: 'btn go' }, t.save); back.append(...said.childNodes);
      said.replaceChildren(h('form', { class: 'write', onsubmit: press(go, async () => { const body = area.value.trim(); if (body.length < 2) throw new Error('empty'); const st = await api.editComment(c.id, body), changed = body !== c.body; redraw({ ...c, body, status: st, ...(changed ? { edited_at: new Date().toISOString(), tr: null, ask: false } : {}) }); if (st === 'held') toast(t.heldComment); }) }, h('div', {}, area, h('p', { class: 'problem', role: 'alert' }), h('p', { class: 'acts' }, go, h('button', { type: 'button', class: 'btn', onclick: () => said.replaceChildren(...back.childNodes) }, t.cancel))))); area.focus(); };
    const redraw = (x) => { const now = one(x), old = rows.get(c.id); li.replaceWith(now); [...kids.children].forEach((y) => old.append(y)); };
    const li = h('li', { id: `c${c.id}`, class: chosen ? 'best' : c.status }, c.status === 'gone' ? h('p', { class: 'note' }, t.gone) : c.muted ? h('p', { class: 'note' }, t.mutedOne, ' ', h('button', { type: 'button', class: 'plain', onclick: () => { c.muted = false; redraw(c); } }, t.more)) : [chosen && h('p', { class: 'best1' }, icon('check'), t.best), byline(c.author, h('span', { class: 'meta' }, time(c.created_at), c.edited_at && ` · ${t.edited}`)), c.status !== 'live' && h('p', { class: 'wait' }, c.status === 'held' ? t.held : t.hidden), said,
      h('p', { class: 'row' }, c.status === 'live' && likeButton(api, me, c, { comment: c.id }, gate), c.status === 'live' && !locked && h('button', { type: 'button', class: 'act', onclick: () => { if (!me?.profile) return gate(); slot.replaceChildren(form(c.id, () => slot.replaceChildren(), c.parent && !own ? c.author?.handle : null)); } }, icon('talk'), t.reply), menu([
        pick && c.status === 'live' && [chosen ? t.bestOff : t.bestOn, async () => { await api.best(where.post, chosen ? null : c.id); again?.(); }],
        own && (!locked || me?.mod) && [t.edit, change],
        own && [t.del, async () => { if (await ask(t.delSure, '', t.del)) { await api.delComment(c.id); if (kids.children.length) li.replaceChildren(h('p', { class: 'note' }, t.gone), kids); else li.remove(); count--; show(); } }, true],
        !own && [t.report, () => (me?.profile ? reportBox(api, { comment: c.id }) : leave(removalLink(`${location.href.replace(/#c\d+$/, '')}#c${c.id}`)))], me?.mod && !own && [t.removeIt, async () => { const why = await askText(t.removeIt, t.why, t.removeIt); if (why === null) return; await api.act('remove', 'comment', c.id, why); li.remove(); count--; show(); }, true]])), slot], kids);
    rows.set(c.id, kids); return li;
  };
  const add = (cs, fresh) => { for (const c of cs) { (c.parent && rows.get(c.parent) || list).append(one(c)); if (c.status === 'live') count++; } show(); if (fresh) document.getElementById(`c${cs[0].id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const load = async () => { const cs = await api.comments({ ...where, skip }); skip += cs.length; add(cs); more.replaceChildren(...(cs.length === 100 ? [h('button', { class: 'btn', onclick: (e) => press(e.currentTarget, load)(e) }, t.more)] : [])); };
  await load(); show(); if (best) { let top = document.createElement('i'); for (const x of list.children) if (x.id === `c${best}` || x.querySelector(`#c${+best}`)) top = x; if (top.id) list.prepend(top); } // the best answer, or the talk it stands in, comes first
  return h('section', { class: 'com' }, head, locked ? h('p', { class: 'note' }, t.locked) : me?.profile ? form(null) : h('p', { class: 'acts' }, h('button', { class: 'btn go', onclick: gate }, t.toComment)), empty, list, more);
}
export const rulesNote = () => { const t = T(); return h('div', { class: 'rulesnote' }, h('h2', {}, t.rulesH), h('ul', {}, t.rulesShort.map((r) => h('li', {}, r))), h('a', { href: `${root()}/community/rules/` }, t.rulesAll)); };
// The way to the page for whoever wants to write a whole article.
export const writeNote = () => { const t = T(); return h('div', { class: 'rulesnote' }, h('h2', {}, t.writeH), h('p', {}, t.writeSay), h('p', { class: 'acts' }, h('a', { class: 'btn', href: link('/article') }, t.art.add)), h('a', { href: `${root()}/write/` }, t.art.tips)); };
export { share };
