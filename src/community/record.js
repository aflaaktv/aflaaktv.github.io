// A member's record: what they did here, for a university or an employer. The member chooses the parts and switches the link on or off (backend: public.records).
import { T, h, icon, nf, lang, face, press, toast, err, ask, base } from './core.js';
import { link } from './parts.js';
const PARTS = ['since', 'topics', 'posts', 'best', 'sources'];
const day = (d) => new Date(d).toLocaleDateString(lang() === 'ar' ? 'ar-u-nu-latn' : lang(), { day: 'numeric', month: 'long', year: 'numeric' });
const address = (token) => `${location.origin}${base()}#/record/${token}`;
// Only an ordinary web address becomes a link; its text is the address itself.
const outside = (u) => { let x; try { x = new URL(u); } catch { return u; } return /^https?:$/.test(x.protocol) ? h('a', { href: x.href, rel: 'nofollow ugc noopener noreferrer', target: '_blank', dir: 'ltr' }, x.href.replace(/^https?:\/\/(www\.)?/, '').slice(0, 90)) : u; };
function sheet(r, url) {
  const t = T(), w = t.rec, part = (name, ...body) => h('section', {}, h('h2', {}, name), body), rows = (list, f) => h('ul', {}, list.map((x) => h('li', {}, f(x)))), post = (x, more) => [h('a', { href: link(`/p/${x.id}`), dir: 'auto' }, x.title || t.postKind), h('small', {}, [x.topic && t.topics[x.topic], more, day(x.at)].filter(Boolean).join(' · '))];
  const best = [...(r.best ?? []).map((x) => ({ ...x, kind: 'best' })), ...(r.picks ?? []).map((x) => ({ ...x, kind: 'pick' })), ...(r.liked ?? []).map((x) => ({ ...x, kind: 'liked' }))], empty = !(r.topics?.length || r.pages || r.list?.length || best.length || r.links?.length);
  return h('article', { class: 'rec' }, h('p', { class: 'recbrand' }, h('b', {}, 'AFLAAK'), h('span', {}, w.of)), h('h1', { dir: 'auto' }, r.name), h('p', { class: 'note', dir: 'ltr' }, `@${r.handle}`), r.since && h('p', {}, `${w.since} ${day(r.since)}`), empty && h('p', { class: 'note' }, w.empty),
    r.topics && (r.topics.length > 0 || r.pages > 0) && part(w.topics, rows(r.topics, (x) => [h('b', {}, t.topics[x.topic]), h('span', {}, [x.posts && `${w.posts}: ${nf(x.posts)}`, x.sourced && `${w.sourced}: ${nf(x.sourced)}`, x.comments && `${w.comments}: ${nf(x.comments)}`].filter(Boolean).join(' · '))]), r.pages > 0 && h('p', {}, `${w.pages}: ${nf(r.pages)}`)),
    best.length > 0 && part(w.best, rows(best, (x) => [...post(x, x.kind === 'best' ? w.asBest : x.kind === 'liked' ? `${w.likes}: ${nf(x.likes)}` : w.asPick), x.said && h('span', { dir: 'auto' }, x.said)])),
    r.list?.length > 0 && part(`${w.wrote} (${nf(r.posts)})`, rows(r.list, (x) => post(x, x.kind === 'article' ? t.art.team : x.kind === 'idea' ? t.idea.kind : x.kind === 'talk' ? t.talkKind : t.postKind))),
    r.links?.length > 0 && part(`${w.sources} (${nf(r.sources)})`, h('p', { class: 'note' }, w.sourcesSay), h('ul', { class: 'src' }, r.links.map((u) => h('li', {}, outside(u))))),
    h('div', { class: 'recend' }, h('p', {}, w.limits), h('p', {}, `${w.read} ${day(r.day)}. ${url ? w.check : ''}`, url && h('bdi', { dir: 'ltr' }, ` ${url}`))));
}
const page = (...k) => h('div', { class: 'cbody one' }, h('div', { class: 'main' }, k));
const print = () => h('button', { type: 'button', class: 'btn', onclick: () => window.print() }, T().rec.pdf);
export async function view(api, token) {
  const t = T(), r = await api.record(token); if (!r) return [page(h('h1', {}, t.rec.none), h('p', {}, t.rec.noneSay))];
  document.title = `${r.name} | ${t.rec.title}`; return [page(sheet(r, address(token)), h('p', { class: 'acts noprint' }, print()))];
}
export async function edit(api) {
  const t = T(), w = t.rec, box = h('div', { class: 'main' }); let m = await api.myRecord(); document.title = `${m.record.name} | ${w.title}`;
  const save = async (o, fresh = false) => { try { m = await api.setRecord({ on: m.on, parts: m.parts, picks: m.picks, ...o, fresh }); toast(t.saved); } catch (x) { toast(err(x)); } draw(); };
  function draw() {
    const on = h('input', { type: 'checkbox', checked: m.on, onchange: (e) => save({ on: e.target.checked }) }), url = m.on && address(m.token);
    box.replaceChildren(h('div', { class: 'sheet noprint' }, h('h1', {}, w.title), h('p', {}, w.say), h('h2', {}, w.show), PARTS.map((k) => h('label', { class: 'pick' }, h('input', { type: 'checkbox', checked: m.parts.includes(k), onchange: (e) => save({ parts: e.target.checked ? [...m.parts, k] : m.parts.filter((x) => x !== k) }) }), h('span', {}, w.part[k]))),
      m.mine.length > 0 && m.parts.includes('best') && h('details', {}, h('summary', {}, w.choose), m.mine.map((p) => h('label', { class: 'pick' }, h('input', { type: 'checkbox', checked: m.picks.includes(p.id), disabled: !m.picks.includes(p.id) && m.picks.length >= 5, onchange: (e) => save({ picks: e.target.checked ? [...m.picks, p.id] : m.picks.filter((x) => x !== p.id) }) }), h('span', { dir: 'auto' }, p.title || t.postKind)))),
      h('h2', {}, w.linkH), h('label', { class: 'pick' }, on, h('span', {}, w.on)), h('p', { class: 'note' }, m.on ? w.onSay : w.offSay), url && h('p', { class: 'recurl', dir: 'ltr' }, url),
      h('p', { class: 'acts' }, url && h('button', { type: 'button', class: 'btn go', onclick: async () => { try { await navigator.clipboard.writeText(url); toast(t.copied); } catch {} } }, w.copy), print(), url && h('button', { type: 'button', class: 'plain', onclick: async () => { if (await ask(w.newH, w.newSay, w.fresh)) save({}, true); } }, w.fresh))), sheet(m.record, url || null));
  }
  draw(); return [h('div', { class: 'cbody one' }, box)];
}
