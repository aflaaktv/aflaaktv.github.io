import { skyMachine } from './skymachine.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get: (k) => { try { return localStorage[k]; } catch { return null; } }, set: (k, v) => { try { localStorage[k] = v; } catch {} } };
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NAV = { iw: 'he', nb: 'no', nn: 'no', tl: 'fil', in: 'id' };
export function wanted(has) { for (let l of navigator.languages || []) { l = l.toLowerCase(); let b = l.split('-')[0]; b = b === 'zh' ? (/tw|hk|mo|hant/.test(l) ? 'zh-Hant' : 'zh-Hans') : NAV[b] || b; if (has(b)) return b; } }

function player() {
  const h = $('.hero[data-id]'); if (!h || globalThis.AFLAAK_PREVIEW) return;
  const w = document.createElement('div'), f = document.createElement('iframe'), l = document.documentElement.lang; w.className = 'screen'; w.append(f);
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = document.title;
  const play = (at = 0) => { const n = $('#hint'); if (n) n.hidden = true; f.src = `https://www.youtube-nocookie.com/embed/${h.dataset.id}?autoplay=1&start=${at}&hl=${l}&cc_lang_pref=${l}`; if (!w.isConnected) h.append(w); h.classList.add('playing'); h.scrollIntoView({ behavior: 'smooth' }); };
  $('.play', h).addEventListener('click', (e) => { e.preventDefault(); play(); });
  $$('[data-at]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); play(+a.dataset.at); }));
}
// Opening screen: one film at a time, eight seconds each, until the visitor holds it or scrolls away.
function stage() {
  const s = $('.stage'); if (!s) return; const slides = $$('.slide', s), tabs = $$('.tab', s), hold = $('.hold', s); let i = 0, t, held = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mark = () => { hold.setAttribute('aria-pressed', held); s.classList.toggle('run', !held); clearTimeout(t); if (!held && s.isConnected) t = setTimeout(() => (document.hidden || scrollY > innerHeight * 0.7 ? mark() : go(i + 1)), 8000); };
  const go = (n) => { i = (n + slides.length) % slides.length; slides.forEach((x, k) => { x.classList.toggle('on', k === i); x.inert = k !== i; x.setAttribute('aria-hidden', k !== i); }); tabs.forEach((x, k) => x.setAttribute('aria-current', k === i)); mark(); };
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
function comments(api, lang) {
  const c = $('.comments'); if (!c || !api) return; const form = $('form', c), list = $('.clist', c), none = $('.none', c), path = c.dataset.path;
  if (!form) return;
  const show = (rows) => { none.hidden = rows.length > 0; list.innerHTML = rows.map((r) => `<li><b>${esc(r.n)}<time>${new Date(r.d).toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : lang)}</time></b>${esc(r.t).replace(/\n/g, '<br>')}</li>`).join(''); };
  if (api !== 'demo') new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fetch(`${api}?a=list&p=${encodeURIComponent(path)}`).then((r) => r.json()).then(show).catch(() => {}); } }, { rootMargin: '800px' }).observe(c);
  const t0 = Date.now();
  form.addEventListener('submit', (e) => { e.preventDefault(); const f = new FormData(form); if (f.get('site')) return; const b = $('button', form); b.disabled = true; const done = () => { form.reset(); b.disabled = false; $('.done', form).hidden = false; }; if (api === 'demo') return done(); fetch(api, { method: 'POST', body: JSON.stringify({ a: 'comment', p: path, l: lang, n: f.get('name'), t: f.get('text'), s: Math.round((Date.now() - t0) / 1000) }) }).then(done).catch(() => { b.disabled = false; }); });
}
function visits(api, lang, path) {
  if (!/^https:/.test(api) || /bot|crawl|spider|lighthouse/i.test(navigator.userAgent) || navigator.webdriver) return; const t0 = Date.now(); let deep = 0, sent = false, ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
  if (ref === location.hostname) ref = '';
  addEventListener('scroll', () => { deep = Math.max(deep, Math.round((100 * (scrollY + innerHeight)) / document.documentElement.scrollHeight)); }, { passive: true });
  const send = () => { if (sent) return; sent = true; navigator.sendBeacon(api, JSON.stringify({ a: 'view', p: path || 'home', l: lang, z: Intl.DateTimeFormat().resolvedOptions().timeZone, r: ref, s: Math.min(3600, Math.round((Date.now() - t0) / 1000)), d: deep, m: innerWidth < 700 ? 1 : 0 })); };
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && send()); addEventListener('pagehide', send);
}
function quiz() {
  const c = $('.quiz .q'); if (!c) return; const T = JSON.parse(c.dataset.t), LV = JSON.parse(c.dataset.lv), all = JSON.parse($('#claims').textContent).sort(() => Math.random() - 0.5); let i = 0, ok = 0, seen = 0;
  const q = $('.claim', c), o = $$('.opts button', c), a = $('.ans', c), s = $('.score', c), right = (n) => (n >= 3 ? 0 : n === 2 ? 1 : 2);
  const next = () => { q.textContent = all[i % all.length].c; a.hidden = true; o.forEach((b) => { b.disabled = false; b.className = ''; }); };
  o.forEach((b) => (b.onclick = () => { const x = all[i % all.length], r = right(x.n), g = +b.dataset.a; seen++; if (g === r) ok++; o.forEach((k, j) => { k.disabled = true; k.className = j === r ? 'yes' : j === g ? 'no' : ''; }); a.innerHTML = `<p><b>${T.r[g === r ? 0 : 1]} ${esc(LV[x.n])}.</b> ${esc(x.w)} <a href="${x.u}">${esc(x.t)}</a></p><button class="nextq">${T.n}</button>`; a.hidden = false; $('.nextq', a).onclick = () => { i++; next(); }; s.textContent = `${T.s}: ${ok} / ${seen}`; }));
  next();
  $$('.filter button').forEach((b) => (b.onclick = () => { $$('.filter button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.claims.index li').forEach((l) => (l.hidden = b.dataset.f !== '' && l.dataset.n !== b.dataset.f)); }));
}
function search(lang) {
  const d = $('#search'), q = $('#q'), hits = $('.hits', d); let rows;
  const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  q.oninput = async () => { rows ||= (await fetch(`${globalThis.AFLAAK_BASE ?? '/'}search/${lang}.json`).then((r) => r.json())).map((r) => [...r, norm(r[0]), norm(r[3])]); const w = norm(q.value).split(/\s+/).filter(Boolean); if (!w.length) return (hits.innerHTML = '');
    const f = rows.map((r) => [w.every((k) => r[4].includes(k)) ? 3 : w.every((k) => r[4].includes(k) || r[5].includes(k)) ? 1 : 0, r]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 14);
    hits.innerHTML = f.map(([, r]) => { const at = Math.max(0, r[5].indexOf(w[0]) - 50); return `<li><a href="${r[1]}"><b>${esc(r[0])}</b><span>${esc(r[2])} · ${esc(r[3].slice(at, at + 130))}</span></a></li>`; }).join(''); };
}
export function init() {
  const b = document.body, { lang, api = '', path = '' } = b.dataset;
  $$('[data-open]').forEach((x) => (x.onclick = () => $('#' + x.dataset.open).showModal())); $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('a')) d.close(); }));
  $$('[data-setlang]').forEach((a) => a.addEventListener('click', () => store.set('lang', a.dataset.setlang)));
  $$('.copy').forEach((x) => (x.onclick = async () => { try { await navigator.clipboard.writeText(x.dataset.copy); const t = x.textContent; x.textContent = x.dataset.done; setTimeout(() => (x.textContent = t), 1600); } catch {} }));
  $$('.share').forEach((x) => (x.onclick = async () => { const { url, title, done } = x.dataset; try { if (navigator.share) return await navigator.share({ url, title }); await navigator.clipboard.writeText(url); const s = $('span', x), t = s.textContent; s.textContent = done; setTimeout(() => (s.textContent = t), 1600); } catch {} }));
  if (innerWidth < 1000) $$('.chap,.toc').forEach((l) => (l.closest('details').open = false));
  $$('.world').forEach((w) => (w.scrollLeft = w.scrollWidth * 0.585 - w.clientWidth / 2));
  stage(); halls(); $$('.sky').forEach(skyMachine); player(); quiz(); search(lang); comments(api, lang); visits(api, lang, path);
  const sl = $('#sloc'); if (sl) { const m = JSON.parse(sl.textContent), k = store.get('lang') || wanted((x) => m[x]); if (k && m[k] && k !== 'en') { const v = m[k]; document.documentElement.lang = k; document.documentElement.dir = v[7]; $$('[data-l]').forEach((e) => { e.textContent = v[e.dataset.l]; if (e.dataset.h) e.href = v[e.dataset.h]; }); } }
  const nf = $('#nf'); if (nf) { const m = JSON.parse(nf.dataset.t), g = location.pathname.split('/')[1], k = m[g] ? g : store.get('lang') || wanted((x) => m[x]); if (m[k]) { nf.textContent = m[k][0]; $('#nfh').textContent = m[k][1]; $('#nfh').href = m[k][2]; } }
  const h = $('#hint'), hs = $('#hints'); if (h && hs && !sl && !store.get('lang') && !store.get('nohint')) { const m = JSON.parse(hs.textContent), k = wanted((x) => x === lang || m[x]); if (k && k !== lang) { const a = $('a', h); a.textContent = m[k][0]; a.href = m[k][1]; a.lang = k; a.onclick = () => store.set('lang', k); $('button', h).onclick = () => { h.hidden = true; store.set('nohint', 1); }; h.hidden = false; addEventListener('scroll', () => { if (scrollY > innerHeight * 0.6) h.hidden = true; }, { passive: true }); } }
}
grow();
if (!globalThis.AFLAAK_PREVIEW) init();
globalThis.AFLAAK_INIT = init;
