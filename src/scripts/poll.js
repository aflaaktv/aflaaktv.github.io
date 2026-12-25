// A question with two to four answers. The visitor votes, and only then sees the real shares, our rating of the evidence and its source.
// This browser remembers the answer it gave. The service gets the answer and a number made up for this one question; it keeps only how many votes each answer has.
import { community } from '../community/config.js';
const K = 'aflaak-votes', mem = {};
const kept = () => { try { return JSON.parse(localStorage.getItem(K)) ?? mem; } catch { return mem; } }, keep = (id, v) => { const all = { ...kept(), [id]: v }; Object.assign(mem, all); try { localStorage.setItem(K, JSON.stringify(all)); } catch {} };
const ask = async (path, body) => {
  let r; try { r = await fetch(`${community.url}/rest/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { apikey: community.key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { throw new Error('offline'); }
  const j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.message ?? 'try_again'); return j;
};
const FIELDS = (l) => `select=id,post_id,page,answers,facts,say:say->${l},en:say->en`;
const ready = (rows, l) => (rows ?? []).map(({ en, ...p }) => ({ ...p, lang: p.say ? l : 'en', say: p.say ?? en }));
export const pollsOf = async (posts, l) => (community.demo ? globalThis.AFLAAK_POLLS?.(posts, l) ?? [] : posts.length ? ready(await ask(`polls?${FIELDS(l)}&post_id=in.(${posts.map(Number).join()})`).catch(() => []), l) : []);
export const pollAt = async (page, l) => (community.demo ? globalThis.AFLAAK_POLLS?.(page, l)?.[0] : ready(await ask(`polls?${FIELDS(l)}&page=eq.${encodeURIComponent(page)}`).catch(() => []), l)[0]);
async function send(p, a) {
  const old = kept()[p.id], v = old ?? { k: [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''), a }; if (!old) keep(p.id, v); const body = { p_poll: p.id, p_choice: a, p_code: v.k }; let r;
  if (community.demo) { r = { n: p.say.a.map((x, i) => +(i + 1 === a)), counted: true }; }
  else try { r = await ask('rpc/vote', body); } catch (x) {
    // Only while votes need an account: a member's vote goes with their session, anyone else is shown the way in.
    if (x.message !== 'sign_in') throw x; const [{ service }, { leave, base }] = await Promise.all([import('../community/box.js'), import('../community/core.js')]), api = await service(), go = (h) => { leave(`${base()}?back=${encodeURIComponent(location.pathname)}#/${h}`); return null; };
    if (!api.signedIn()) return go('join'); try { r = await api.vote(body); } catch (y) { if (['sign_in', 'no_profile'].includes(y.message)) return go(api.signedIn() ? 'finish' : 'join'); throw y; }
  }
  const mine = r.counted ? a : old ? old.a : 0; keep(p.id, { k: v.k, a: mine, ok: 1 }); return { n: r.n, mine };
}
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k != null && k !== false)); return e; };
// p: the question; w: the words of the page (src/data/votes.js); head: the tag for the question itself, left out where it stands above already; talk: where to discuss it.
export function draw(p, w, { head = '', talk = '' } = {}) {
  const page = document.documentElement.lang || 'en', nums = page === 'ar' ? 'ar-u-nu-latn' : page, pc = (x) => new Intl.NumberFormat(nums, { style: 'percent', maximumFractionDigits: 0 }).format(x), nf = (x) => new Intl.NumberFormat(nums).format(x);
  const own = (e) => { if (p.lang !== page) { e.lang = p.lang; e.dir = 'auto'; } return e; }, facts = p.facts ?? [], box = el('section', 'poll'), body = el('div', 'pl-in'), note = el('p', 'pl-n'), bad = el('p', 'pl-bad'); bad.setAttribute('role', 'alert');
  const title = head && own(el(head, 'pl-q', p.say.q)); box.setAttribute('aria-label', p.say.q); box.append(el('p', 'pl-k', facts.length ? w.ask : w.pick), ...(title ? [title] : []), body, bad, note);
  const tell = ({ n, mine }, fresh) => {
    const all = n.reduce((x, y) => x + +y, 0), list = el('ol', 'pl-r', ...p.say.a.map((t, i) => { const part = all ? n[i] / all : 0, bar = el('i', '', el('b')), li = el('li', i + 1 === mine ? 'mine' : '', own(el('span', '', t)), el('strong', '', pc(part)), bar); bar.setAttribute('aria-hidden', 'true'); bar.style.setProperty('--w', part); if (i + 1 === mine) li.children[0].append(' ', el('em', '', w.mine)); return li; }));
    const say = facts.length > 0 && el('div', 'pl-f', el('h3', '', w.says), el('ul', 'claims', ...facts.map((f, i) => { const lv = el('span', `level v${f.n}`), dots = el('i', '', ...[1, 2, 3, 4].map((k) => el('b', k <= f.n ? 'on' : ''))), a = el('a', '', f.by); dots.setAttribute('aria-hidden', 'true'); lv.append(dots, w.lv[f.n]); a.href = f.url; a.rel = 'noopener'; a.dir = 'auto'; const [c, why] = p.say.f[i]; return el('li', '', lv, own(el('strong', '', c)), el('p', '', own(el('span', '', why)), ' ', a)); })));
    const on = talk && el('p', 'acts', Object.assign(el('a', 'btn', w.talk), { href: talk })); note.textContent = w.votes.replace('{n}', nf(all)); body.replaceChildren(...[list, note, say, on].filter(Boolean)); bad.textContent = ''; box.classList.add('told');
    if (fresh) { box.classList.add('fresh'); list.tabIndex = -1; list.focus({ preventScroll: true }); }
  };
  const buttons = p.say.a.map((t, i) => { const b = own(el('button', '', t)); b.type = 'button'; b.onclick = async () => { buttons.forEach((x) => (x.disabled = true)); b.classList.add('on'); bad.textContent = ''; try { const r = await send(p, i + 1); if (r) tell(r, true); } catch { bad.textContent = w.err; buttons.forEach((x) => (x.disabled = false)); b.classList.remove('on'); } }; return b; });
  body.append(el('div', 'pl-a', ...buttons)); note.textContent = w.rule;
  const was = kept()[p.id]; if (was?.ok && !community.demo) ask(`tallies?select=n&poll=eq.${+p.id}`).then((r) => r?.[0] && tell({ n: r[0].n, mine: was.a })).catch(() => {});
  return box;
}
// The question of a film, a story or an article, on its own page.
export async function onPage(place) {
  const p = await pollAt(place.dataset.page, document.documentElement.lang || 'en'); if (!p) return; place.append(draw(p, JSON.parse(place.dataset.w), { head: 'h2', talk: p.post_id ? place.dataset.talk + p.post_id : '' })); place.hidden = false;
}
