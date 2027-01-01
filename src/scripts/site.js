import { wanted } from './wanted.js';
import { mark, team } from './team.js';
import { intro, motion } from './motion.js';
export { wanted };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: (k) => { try { const v = localStorage.getItem(k); return k !== 'lang' || /^[a-z]{2,3}(-Han[st])?$/.test(v) ? v : null; } catch { return null; } }, set: (k, v) => { try { localStorage[k] = v; } catch {} } };
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
if (location.protocol === 'http:' && location.hostname.endsWith('aflaak.tv')) location.protocol = 'https:';
mark();

function player() {
  const h = $('.hero[data-id]'); if (!h || globalThis.AFLAAK_PREVIEW) return;
  const w = document.createElement('div'), f = document.createElement('iframe'), l = document.documentElement.lang; w.className = 'screen'; w.append(f);
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = document.title;
  // It plays where the press was: in the opening picture or in the player under it. Chapters use the one that is on, and the player when none is.
  const tv = $('.tvbox') ?? h; let on = tv;
  const play = (at = 0, place = on) => { const n = $('#hint'); if (n) n.hidden = true; on.classList.remove('playing'); on = place; f.src = `https://www.youtube-nocookie.com/embed/${h.dataset.id}?autoplay=1&start=${at}&hl=${l}&cc_lang_pref=${l}`; if (w.parentNode !== on) on.append(w); on.classList.add('playing'); on.scrollIntoView({ behavior: 'smooth', block: on === h ? 'start' : 'center' }); };
  for (const p of new Set([h, tv])) $('.play', p).addEventListener('click', (e) => { e.preventDefault(); play(0, p); });
  $$('[data-at]').forEach((a) => a.addEventListener('click', (e) => { if (!a.href) return; e.preventDefault(); play(+a.dataset.at); }));
}
// A page that is online before its film: the date in the reader's own time, and the player by itself when the film is out.
function opening() {
  const all = $$('[data-from],[data-until]'), links = $$('[data-href]'); if (!all.length && !links.length) return;
  $$('time[data-loc]').forEach((e) => { try { const t = new Intl.DateTimeFormat(e.dataset.loc, { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(e.dateTime)); if (!/\bM\d/.test(t)) e.textContent = t; } catch {} }); // a browser without the month names of a language writes "M12": the built time, in UTC, stays then
  const look = () => { const now = Date.now(); let next = 1 / 0; const past = (iso) => { const d = Date.parse(iso) - now; if (d > 0) next = Math.min(next, d); return d <= 0; };
    all.forEach((e) => { const f = e.dataset.from; e.hidden = f ? !past(f) : past(e.dataset.until); }); links.forEach((a) => past(a.dataset.on) && (a.href = a.dataset.href));
    if (next < 1 / 0) setTimeout(look, Math.min(next + 300, 6e5)); }; look();
}
// Opening screen: one film at a time, eight seconds each, until the visitor holds it or scrolls away.
function stage() {
  const s = $('.stage'); if (!s) return; const slides = $$('.slide', s), tabs = $$('.tab', s), hold = $('.hold', s); let i = 0, t, held = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mark = () => { hold.setAttribute('aria-pressed', held); s.classList.toggle('run', !held); clearTimeout(t); if (!held && s.isConnected) t = setTimeout(() => (document.hidden || scrollY > innerHeight * 0.7 ? mark() : go(i + 1)), 8000); };
  const go = (n) => { i = (n + slides.length) % slides.length; slides.forEach((x, k) => { x.classList.toggle('on', k === i); x.inert = k !== i; x.setAttribute('aria-hidden', k !== i); }); tabs.forEach((x, k) => x.setAttribute('aria-current', k === i)); intro($('.say', slides[i]), 200); mark(); };
  tabs.forEach((b, k) => (b.onclick = () => go(k))); hold.onclick = () => { held = !held; mark(); };
  let x0 = null; const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  s.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true }); s.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1) * rtl); }, { passive: true });
  setTimeout(() => $$('.slide img', s).forEach((m) => (m.loading = 'eager')), 1500); mark();
}
// Walk through time: arrows, touch, keyboard and dragging with the mouse.
function halls() {
  $$('.walk').forEach((w) => { const h = $('.hall', w), rtl = document.documentElement.dir === 'rtl' ? -1 : 1; let x = null, moved = 0;
    $$('[data-go]', w).forEach((b) => (b.onclick = () => h.scrollBy({ left: +b.dataset.go * rtl * h.clientWidth * 0.7, behavior: 'smooth' })));
    h.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { x = [e.clientX, h.scrollLeft]; moved = 0; } });
    h.addEventListener('pointermove', (e) => { if (!x) return; if (!e.buttons) return (x = null); moved = Math.abs(e.clientX - x[0]); if (moved > 6) { h.style.scrollSnapType = 'none'; h.scrollLeft = x[1] - (e.clientX - x[0]); } });
    h.addEventListener('pointerup', () => { x = null; h.style.scrollSnapType = ''; }); h.addEventListener('dragstart', (e) => e.preventDefault());
    h.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true); });
}
// The photo you press grows into the opening photo of its page (browsers without view transitions simply open the page).
function grow() {
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href*="/films/"],a[href*="/news/"],a[href*="/articles/"]'), m = a && $('.ph', a); if (!m) return; $$('.film .hero .cam .ph').forEach((x) => (x.style.viewTransitionName = 'none')); m.style.viewTransitionName = 'pic'; }, true);
}
// Comments load only when a reader comes near them (src/community).
function comments() {
  const c = $('.comments[data-club]'); if (!c) return; const go = () => import('../community/box.js').then((m) => m.box(c));
  if (location.hash === '#comments') go(); else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '900px' }).observe(c);
}
// The newest community posts on the home page come only when the reader gets near them.
function fresh() { const e = $('#latest'); if (e) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); import('./latest.js').then((m) => m.latest(e)).catch(() => {}); } }, { rootMargin: '700px' }).observe(e); }
// The number of views comes after the page itself, and only where the page has a place for it.
function seen() { const e = $('.seen[data-page]'); if (e) (globalThis.requestIdleCallback ?? setTimeout)(() => import('./views.js').then((m) => m.views(e)).catch(() => {})); }
// The question of this page, if it has one.
function question() { const e = $('.pollbox'); if (e) (globalThis.requestIdleCallback ?? setTimeout)(() => import('./poll.js').then((m) => m.onPage(e)).catch(() => {})); }
function visits(api, lang, path) {
  if (!/^https:/.test(api) || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent) || navigator.webdriver || team()) return; let t0 = Date.now(), deep = 0, sent = false, ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
  if (ref === location.hostname) ref = '';
  addEventListener('scroll', () => { deep = Math.max(deep, Math.round((100 * (scrollY + innerHeight)) / document.documentElement.scrollHeight)); }, { passive: true });
  document.addEventListener('prerenderingchange', () => { t0 = Date.now(); });
  const send = () => { if (sent || document.prerendering || team()) return; sent = true; navigator.sendBeacon(api, JSON.stringify({ a: 'view', p: path || 'home', l: lang, z: Intl.DateTimeFormat().resolvedOptions().timeZone, r: ref, s: Math.min(3600, Math.round((Date.now() - t0) / 1000)), d: deep, m: innerWidth < 700 ? 1 : 0 })); };
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && send()); addEventListener('pagehide', send);
}
function quiz() {
  const c = $('.quiz .q'); if (!c) return; const T = JSON.parse(c.dataset.t), LV = JSON.parse(c.dataset.lv), claims = JSON.parse($('#claims').textContent), all = [claims[0], ...claims.slice(1).sort(() => Math.random() - 0.5)]; let i = 0, ok = 0, seen = 0;
  const q = $('.claim', c), o = $$('.opts button', c), a = $('.ans', c), s = $('.score', c), right = (n) => (n >= 3 ? 0 : n === 2 ? 1 : 2);
  const next = () => { q.textContent = all[i % all.length].c; a.hidden = true; o.forEach((b) => { b.disabled = false; b.className = ''; }); };
  o.forEach((b) => (b.onclick = () => { const x = all[i % all.length], r = right(x.n), g = +b.dataset.a; seen++; if (g === r) ok++; o.forEach((k, j) => { k.disabled = true; k.className = j === r ? 'yes' : j === g ? 'no' : ''; }); a.innerHTML = `<p><b>${T.r[g === r ? 0 : 1]} ${esc(LV[x.n])}.</b> ${esc(x.w)} <a href="${x.u}">${esc(x.t)}</a></p><button class="nextq">${T.n}</button>`; a.hidden = false; $('.nextq', a).onclick = () => { i++; next(); }; s.textContent = `${T.s}: ${ok} / ${seen}`; }));
  next();
  $$('.filter button').forEach((b) => (b.onclick = () => { $$('.filter button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.claims.index li').forEach((l) => (l.hidden = b.dataset.f !== '' && l.dataset.n !== b.dataset.f)); }));
}
// The search loads with its first opening (search.js).
let loaded; const book = () => (loaded ??= import('./search.js').then((m) => m.open(document.body.dataset.lang)).catch(() => (loaded = null)));
function search() { for (const b of $$('[data-open=search]')) b.addEventListener('click', book); }
// A list of several pages can't be sifted on one of them: the search does it, over the whole encyclopedia.
function sift(state) { const d = $('#search'); if (!d.open) d.showModal(); book().then(() => { const [cat, st] = $$('.sift select', d), c = $('.atlas')?.dataset.cat; if (!st) return; if (c && [...cat.options].some((o) => o.value === c)) cat.value = c; st.value = state; st.onchange(); }); }
// The encyclopedia: one state of the evidence at a time (also from an address such as #debunked), and a piece picked by chance.
function atlas() {
  const all = $$('.entries li[data-s]'), box = $('[data-states]'), go = $('[data-lucky]'); if (!all.length) return;
  const states = box ? $$('button', box).map((b) => b.dataset.s).filter(Boolean) : [];
  if ($('.pager')) { if (box) $$('button', box).forEach((b) => (b.onclick = () => sift(b.dataset.s))); const look = () => { const s = location.hash.slice(1); if (states.includes(s)) sift(s); }; addEventListener('hashchange', look); look(); if (go) go.onclick = () => $('a', all[Math.floor(Math.random() * all.length)]).click(); return; }
  const pick = (s) => { const on = box && $$('button', box).some((b) => b.dataset.s === s) ? s : ''; if (box) $$('button', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === on)); all.forEach((l) => (l.hidden = !!on && l.dataset.s !== on)); };
  if (box) $$('button', box).forEach((b) => (b.onclick = () => { pick(b.dataset.s); history.replaceState(null, '', b.dataset.s ? `#${b.dataset.s}` : location.pathname); }));
  const look = () => pick(location.hash.slice(1)); addEventListener('hashchange', look); if (location.hash) look();
  if (go) go.onclick = () => { const l = all.filter((x) => !x.hidden); $('a', l[Math.floor(Math.random() * l.length)]).click(); };
}
// The sign-in button of the header turns into the member's own letter and name, and back after signing out.
function account(path) {
  const a = $('#acc'); if (!a) return; const out = a.innerHTML; let was;
  const show = () => { const raw = store.get('aflaak-me'); if (raw === was) return; was = raw; let m; try { m = JSON.parse(raw); } catch {}
    const on = !!m?.n; a.classList.toggle('in', on); a.hash = on ? '#/me' : '#/in'; delete a.dataset.new; if (!on) { a.removeAttribute('aria-label'); a.innerHTML = out; return; }
    const b = document.createElement('b'), n = document.createElement('span'); b.textContent = [...m.n.trim()][0].toUpperCase(); n.textContent = m.n; a.replaceChildren(b, n); a.setAttribute('aria-label', `${a.dataset.in}: ${m.n}`); if (m.u) a.dataset.new = m.u; };
  show(); addEventListener('storage', show); addEventListener('pageshow', show); if (path.startsWith('community/')) new MutationObserver(show).observe($('#main'), { childList: true, subtree: true });
}
// The header stays in view: after the first few lines of a page it becomes a narrow dark bar.
function bar() {
  const t = $('.top'), m = document.createElement('i'); if (!t) return; m.className = 'topmark'; document.body.prepend(m); document.documentElement.style.setProperty('--bar', `${t.offsetHeight}px`);
  new IntersectionObserver((e) => t.classList.toggle('stuck', !e[0].isIntersecting)).observe(m);
}
// The bar at the bottom: on the community's writing page the light moves from "Community" to "Write".
function dock(path) { const d = $$('.dock a'); if (d.length < 5 || !path.startsWith('community/')) return; const look = () => { const w = location.hash.startsWith('#/new'); [[2, w], [4, !w]].forEach(([i, on]) => (on ? d[i].setAttribute('aria-current', 'page') : d[i].removeAttribute('aria-current'))); }; addEventListener('hashchange', look); look(); }
// The letter's form and page (src/scripts/letter.js) load their code with the first press.
function mailme(path) { $$('.mailme').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); import('./letter.js').then((m) => m.ask(f)); })); if (path === 'letter/' && location.hash) import('./letter.js').then((m) => m.confirm()); }
export function init() {
  const b = document.body, { api = '', path = '' } = b.dataset, sl = $('#sloc'), m = sl && JSON.parse(sl.textContent), pick = m && (store.get('lang') || wanted((x) => m[x])), k = m?.[pick] && pick !== 'en' ? pick : null, lang = k ?? b.dataset.lang;
  $$('[data-open]').forEach((x) => (x.onclick = () => $('#' + x.dataset.open).showModal())); $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('a')) d.close(); }));
  $$('[data-setlang]').forEach((a) => a.addEventListener('click', () => store.set('lang', a.dataset.setlang)));
  $$('.copy').forEach((x) => (x.onclick = async () => { try { await navigator.clipboard.writeText(x.dataset.copy); const t = x.textContent; x.textContent = x.dataset.done; setTimeout(() => (x.textContent = t), 1600); } catch {} }));
  $$('.share').forEach((x) => (x.onclick = async () => { const { url, title, done } = x.dataset; try { if (navigator.share) return await navigator.share({ url, title }); await navigator.clipboard.writeText(url); const s = $('span', x), t = s.textContent; s.textContent = done; setTimeout(() => (s.textContent = t), 1600); } catch {} }));
  if (innerWidth < 1000) $$('.chap,.toc').forEach((l) => (l.closest('details').open = false));
  $$('.world').forEach((w) => (w.scrollLeft = w.scrollWidth * 0.585 - w.clientWidth / 2));
  stage(); halls(); opening(); player(); quiz(); search(); atlas(); account(path); bar(); dock(path); mailme(path); fresh(); comments(); seen(); question(); visits(api, lang, path);
  if (k) {
    // The sources address of a film (/s/): the page is built in English and turns into the reader's language here. What it says about the film stands in the page itself.
    const v = m[k], text = (q, d) => { const a = $(q), b = d.querySelector(q); if (a && b) a.innerHTML = b.innerHTML; }, attrs = (q, names, d) => { const a = $(q), b = d.querySelector(q); if (a && b) for (const n of names) b.hasAttribute(n) ? a.setAttribute(n, b.getAttribute(n)) : a.removeAttribute(n); };
    document.documentElement.lang = k; document.documentElement.dir = v[7]; document.title = `${v[0]} · AFLAAK`;
    $$('[data-l]').forEach((e) => { e.textContent = v[e.dataset.l]; if (e.dataset.h) e.href = v[e.dataset.h]; }); $$('[data-k]').forEach((e) => { e.textContent = v[10][e.dataset.k]; });
    $$('[data-setlang]').forEach((a) => (a.dataset.setlang === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); $$('.mailme').forEach((f) => (f.dataset.letter = k));
    // The menus, the letter's form and the names of the buttons come from a page in the reader's language.
    fetch(`/${k}/lost/`).then((r) => (r.ok ? r.text() : Promise.reject())).then((x) => { const d = new DOMParser().parseFromString(x, 'text/html'), acc = $('#acc'), mine = d.querySelector('#acc'), sent = $('.mailme.foot.sent'); document.documentElement.dataset.script = d.documentElement.dataset.script;
      for (const q of ['.skip', 'header nav', '.brand', '.lang span', '.fnav nav', 'footer .sign', 'footer .sub', 'footer .scene .btn', '.dock', '#langs h2', ...(sent ? [] : ['h3', 'div > p', 'label', 'button', '.mailnote'].map((y) => `.mailme.foot ${y}`))]) text(q, d);
      for (const [q, ...n] of [['.brand', 'href'], ['.tools .ic', 'aria-label'], ['.tools .lang', 'aria-label'], ['#q', 'placeholder', 'aria-label'], ['.fnav nav', 'aria-label'], ['.flangs', 'aria-label'], ['.dock', 'aria-label'], ['footer .scene .btn', 'href'], ['.mailme.foot', 'data-letter', 'data-sent', 'data-again', 'lang'], ['.mailme.foot input', 'placeholder']]) attrs(q, n, d);
      if (acc && mine) { const h = acc.hash; if (!acc.classList.contains('in')) acc.innerHTML = mine.innerHTML; else acc.setAttribute('aria-label', `${mine.dataset.in}: ${$('span', acc).textContent}`); acc.dataset.in = mine.dataset.in; acc.href = mine.getAttribute('href'); acc.hash = h; }
    }).catch(() => {}); }
  const nf = $('#nf'); if (nf) {
    // The sources page of a film that came out this minute: say so, look again every 15 seconds for ten minutes, and open it as soon as it is there.
    if (/^\/s\/[a-z0-9-]+\/?$/.test(location.pathname)) { const w = nf.textContent, u = location.pathname.replace(/\/?$/, '/'); let n = 0; nf.textContent = nf.dataset.soon; const t = setInterval(async () => { const r = await fetch(`${u}?n=${Date.now()}`, { cache: 'no-store' }).catch(() => null); if (r?.ok) { clearInterval(t); location.replace(`${u}?n=${Date.now()}`); } else if (++n > 40) { clearInterval(t); nf.textContent = w; } }, 15000); } }
  const h = $('#hint'), other = (c) => $(`link[rel=alternate][hreflang="${c}"]`);
  // The languages of a page stand in its head; the words of the hint are one small file for the whole site, asked for only when there is something to say.
  if (h && !sl && !store.get('lang') && !store.get('nohint')) { const k = wanted((x) => x === lang || !!other(x)); if (k && k !== lang) fetch('/data/suggest.json').then((r) => r.json()).then((m) => { const a = $('a', h); a.textContent = m[k]; a.href = new URL(other(k).href).pathname; a.lang = k; a.onclick = () => store.set('lang', k); $('button', h).onclick = () => { h.hidden = true; store.set('nohint', 1); }; h.hidden = false;
    // It leaves by itself: after ten seconds on screen, or as soon as reading starts, and comes back at most three times. The language menu keeps the choice.
    const n = +(store.get('hintn') || 0) + 1; store.set('hintn', n); if (n >= 3) store.set('nohint', 1);
    const go = () => { if (!h.matches(':hover,:focus-within')) h.hidden = true; }; setTimeout(go, 10000); h.addEventListener('pointerleave', () => setTimeout(go, 3000));
    addEventListener('scroll', () => { if (scrollY > Math.min(160, innerHeight * 0.6)) h.hidden = true; }, { passive: true }); }).catch(() => {}); }
}
grow();
if (!globalThis.AFLAAK_PREVIEW) { motion(); init(); }
globalThis.AFLAAK_INIT = init;
