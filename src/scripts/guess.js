// "Guess the Artifact": one object a day. The visitor sets a place on the map and a year on the line of time, then the answer opens.
import { Map as Flat, Marker } from './flatmap.js';
import { score, squares } from '../lib/score.js';
import { today, dateOf, pick, midnight } from '../lib/day.js';
import { placeOf } from './place.js';
// Remembering a visitor's answers, points and days in a row, on their own device only: the privacy page says so ("On your device"). Only the points of a finished day are sent, without a name, to show the place among that day's players (place.js).
const KEEP = true;
const app = document.querySelector('.gz'), $ = (s, r = app) => r.querySelector(s), D = JSON.parse($('#gz').textContent), T = D.t;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = matchMedia('(max-width:860px)').matches, rtl = document.documentElement.dir === 'rtl';
const plain = (n) => new Intl.NumberFormat(D.lang === 'fa' ? 'fa' : 'en', { useGrouping: false }).format(n), nums = D.lang === 'ar' ? 'ar-u-nu-latn' : D.lang;
const unit = (n, u, d) => new Intl.NumberFormat(nums, { style: 'unit', unit: u, unitDisplay: d }).format(n);
const yearText = (y) => (y < 0 ? D.bc : D.ad).replace('{n}', plain(Math.abs(y)));
const kept = { get: () => { if (!KEEP) return {}; try { return JSON.parse(localStorage['aflaak-guess']) || {}; } catch { return {}; } }, set: (v) => { if (KEEP) try { localStorage['aflaak-guess'] = JSON.stringify(v); } catch {} } };

/* the line of time: the closer to today, the more room a century gets */
const OLD = 4000, NEW = 1900, bend = 1.6;
const yearAt = (v) => { const y = NEW - (NEW + OLD) * (1 - v / 1000) ** bend, s = y < -1000 ? 50 : y < 1000 ? 20 : 10; return Math.round(y / s) * s || 1; };
const spotOf = (y) => 1 - ((NEW - Math.min(NEW, Math.max(-OLD, y))) / (NEW + OLD)) ** (1 / bend);
const range = $('input'), out = $('.gz-year'), band = $('.gz-band'), go = $('.gz-go .btn'), end = $('.gz-end');
$('.gz-ticks').innerHTML = (small ? [-3000, 1, 1000, 1900] : [-3000, -1000, 1, 1000, 1500, 1900]).map((y) => `<li style="--t:${spotOf(y).toFixed(4)}"><bdi dir="ltr">${y < 0 ? `−${plain(-y)}` : plain(y)}</bdi></li>`).join('');

/* the map */
const W = 512, mx = (lng) => (lng + 180) / 360, my = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const box = $('.gz-map .mapbox'), line = $('.gz-line path'), HOME = { center: [18, 22], zoom: -2 };
const map = new Flat({ container: box, ...HOME, minZoom: -2, maxZoom: 6, locale: { 'Map.Title': D.map }, style: { sources: { base: { tiles: [`${location.origin}/earth/b/{z}/{x}/{y}.webp`], minzoom: small ? 1 : 2, maxzoom: 5 } }, layers: [{ id: 'base', source: 'base', minzoom: -3 }] } });
const pin = (c) => { const e = document.createElement('div'); e.className = `gz-pin ${c}`; e.innerHTML = '<svg viewBox="0 0 30 40"><path d="M15 1C7 1 1 7 1 15c0 10 14 24 14 24s14-14 14-24C29 7 23 1 15 1z"/><circle cx="15" cy="15" r="5"/></svg>'; return new Marker({ element: e }).setOffset([0, -20]); };
const mine = pin('mine'), real = pin('real');
let n = 1, piece, guess = null, year = null, answer = null, done = false, timer = 0, pending = null;
const place = (m, [lat, lng]) => { m.el.hidden = false; m.setLngLat([lng, lat]); if (!m.m) m.addTo(map); };
function names() {
  let r; try { r = new Intl.DisplayNames([D.lang], { type: 'region' }); } catch { return; } const font = getComputedStyle(app).fontFamily, feats = [];
  for (const row of D.lands.split(' ')) {
    const [c, lng, lat, z] = row.split(','), t = r.of(c); if (!t || t === c) continue; const k = document.createElement('canvas'), x = k.getContext('2d'), f = `600 ${z < 2.6 ? 30 : 27}px ${font}`;
    x.font = f; k.width = Math.ceil(x.measureText(t).width) + 16; k.height = 52; x.font = f; x.textBaseline = 'middle'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = '#06102699'; x.strokeText(t, k.width / 2, 26); x.fillStyle = '#ffffffe6'; x.fillText(t, k.width / 2, 26);
    map.addImage(c, x.getImageData(0, 0, k.width, k.height)); feats.push({ properties: { c, z: Math.max(1.6, z - 0.4) }, geometry: { coordinates: [+lng, +lat] } });
  }
  map.addSource('lands', { data: { features: feats } }); map.set();
}
map.on('load', () => (document.fonts?.ready ?? Promise.resolve()).then(names));
const draw = () => { if (!done || !guess || !answer) return line.setAttribute('d', ''); const a = map.at(mx(guess[1]), my(guess[0])), b = map.at(mx(answer.at[1]), my(answer.at[0])); line.setAttribute('d', `M${a.map((v) => v.toFixed(1))}L${b.map((v) => v.toFixed(1))}`); };
let touched = false;
map.on('move', () => { draw(); map.root.style.touchAction = map.z > Math.log2(Math.max(box.clientWidth, box.clientHeight) / W) + 0.4 ? 'none' : 'pan-y'; });
// The wheel moves the page until the visitor has begun to use the map.
box.addEventListener('wheel', (e) => { if (!touched && !e.ctrlKey) e.stopPropagation(); }, { capture: true, passive: true });
let down = null; const fingers = new Set();
box.addEventListener('pointerdown', (e) => { fingers.add(e.pointerId); down = fingers.size === 1 && !e.button ? [e.clientX, e.clientY] : null; }, true);
box.addEventListener('pointercancel', (e) => { fingers.delete(e.pointerId); down = null; }, true);
box.addEventListener('pointerup', (e) => { fingers.delete(e.pointerId); if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) return; down = null; const r = box.getBoundingClientRect(); aim(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, true);
box.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aim(0, 0); } });
function aim(dx, dy) {
  touched = true; if (done) return; const s = W * 2 ** map.z; let x = map.x + dx / s; x -= Math.floor(x); const y = map.y + dy / s;
  guess = [(Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI, x * 360 - 180]; place(mine, guess); $('.gz-tap').hidden = true; load().catch(() => {}); ready();
}
app.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => { touched = true; map.about(+b.dataset.z); }));

/* the year */
const tell = () => { year = yearAt(+range.value); out.textContent = yearText(year); range.setAttribute('aria-valuetext', out.textContent); app.classList.add('dated'); ready(); };
range.addEventListener('input', tell);
app.querySelectorAll('[data-y]').forEach((b) => (b.onclick = () => { if (done) return; const from = yearAt(+range.value); let v = +range.value; do v += +b.dataset.y; while (v > 0 && v < 1000 && yearAt(v) === from); range.value = v; tell(); }));
const ready = () => { go.disabled = done || !guess || year === null; };

/* the answer */
const load = () => (pending ??= fetch(`/data/guess/${D.lang}/${piece[0]}.json`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch((e) => { pending = null; throw e; }));
go.onclick = async () => { go.disabled = true; try { answer = await load(); } catch { go.disabled = false; return; } if (!done) reveal(true); };
function reveal(fresh) {
  done = true; const s = score(guess, year, answer), rows = end.querySelectorAll('dl>div'), put = (r, a, b, c) => { const d = r.querySelectorAll('dd'); d[0].textContent = a; d[1].textContent = b; d[2].innerHTML = '<i></i>'.repeat(5); const k = [...squares(c)].filter((x) => x === '🟨').length; [...d[2].children].forEach((x, i) => x.classList.toggle('won', i < k)); d[2].setAttribute('aria-label', `${c}/50`); };
  app.classList.add('gz-told'); range.disabled = true; place(real, answer.at); draw();
  put(rows[0], answer.where, s.place === 50 ? T.spot : unit(Math.max(10, Math.round(s.far / 10) * 10), 'kilometer', 'short'), s.place);
  put(rows[1], answer.when, s.time === 50 ? T.spot : unit(s.years, 'year', 'long'), s.time);
  const a = spotOf(answer.y[0]), b = spotOf(answer.y[1]); band.style.setProperty('--a', a); band.style.setProperty('--b', b); band.hidden = false;
  const story = $('.gz-story'), [tag, h, p] = story.children; h.textContent = answer.t; p.textContent = answer.x; if (answer.by) { const l = document.createElement('a'); l.href = answer.by; l.rel = 'noopener'; l.textContent = new URL(answer.by).hostname.replace(/^www\./, ''); l.dir = 'ltr'; p.append(' ', l); } for (const e of [h, p]) { e.lang = answer.own; e.dir = /^(ar|he|fa)$/.test(answer.own) ? 'rtl' : 'ltr'; } tag.textContent = answer.own === D.lang ? '' : D.en; tag.hidden = answer.own === D.lang;
  $('.gz-rec').href = `https://www.metmuseum.org/art/collection/search/${answer.met}`; $('.gz-go').hidden = true; end.hidden = false;
  const big = $('.gz-score b'), t0 = performance.now(), run = (t) => { const k = calm || !fresh ? 1 : Math.min(1, Math.max(0, (t - t0) / 1100)); big.textContent = plain(Math.round(s.all * k * (2 - k))); if (k < 1) requestAnimationFrame(run); }; run(t0); big.textContent = plain(calm || !fresh ? s.all : 0);
  // show both pins, with room around them
  const x0 = mx(guess[1]), y0 = my(guess[0]); let dx = mx(answer.at[1]) - x0; dx -= Math.round(dx); const dy = my(answer.at[0]) - y0, w = box.clientWidth, h2 = box.clientHeight, z = Math.min(4.6, Math.log2(Math.min((w * 0.62) / Math.max(1e-4, Math.abs(dx)), (h2 * 0.5) / Math.max(1e-4, Math.abs(dy))) / W));
  const cy = y0 + dy / 2, lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * cy))) * 180) / Math.PI; map.flyTo({ center: [(x0 + dx / 2) * 360 - 180, lat], zoom: z, duration: 1400, curve: 1.2 });
  const url = D.url + (n === today() ? '' : `#${n}`), text = `${T.title} #${plain(n)}\n📍 ${squares(s.place)}\n⏳ ${squares(s.time)}\n${plain(s.all)}/100\n`;
  let rank = ''; stand(n, s.all, (line) => { rank = line; });
  const card = { D, no: plain(n), all: plain(s.all), squares: [s.place, s.time].map((x) => [...squares(x)].filter((c) => c === '🟨').length), img: $('.gz-pic img'), rank: () => rank, url, name: `aflaak-${n}.png` }, picb = $('.gz-picb'); let drawn = null;
  // The picture is made ahead of the press: some phones open their share window only right after a touch.
  const make = () => (drawn ??= import('./guesscard.js').then((m) => m.make(card)).catch((e) => { drawn = null; throw e; })); setTimeout(() => make().catch(() => {}), fresh ? 1600 : 400);
  picb.onclick = async () => { picb.disabled = true; try { await (await make()).send(); } catch {} picb.disabled = false; };
  const share = $('.gz-share'); share.onclick = async () => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text: text + (rank && `${rank}\n`) + url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text + (rank && `${rank}\n`) + url); const l = $('span', share), was = l.textContent; if (was === D.copied) return; l.textContent = D.copied; setTimeout(() => (l.textContent = was), 1800); } catch {} };
  if (fresh) { const k = kept.get(); (k.pts ??= {})[n] ??= s.all; if (n === today() && !(k.last >= n)) { k.run = k.last === n - 1 ? (k.run || 0) + 1 : 1; k.last = n; k.was = [guess, year, s.all]; } kept.set(k); }
  if (n === today()) { const k = kept.get(); if (KEEP) { const e = $('.gz-streak'); e.hidden = false; $('b', e).textContent = plain(k.run || 1); } }
  if (fresh) $('.gz-map').scrollIntoView({ block: small ? 'start' : 'nearest', behavior: calm ? 'auto' : 'smooth' });
}

// How today's points compare with everyone's who played today. The points alone are sent, once; the answers stay here.
async function stand(day, pts, told) {
  const e = $('.gz-place'); e.hidden = true; if (!D.v || day !== today()) return; const k = kept.get(), code = k.sent === day ? null : (k.code?.n === day ? k.code.k : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')); if (code) { k.code = { n: day, k: code }; kept.set(k); }
  const r = await placeOf(day, pts, code); if (!r || n !== day) return; if (code) { const now = kept.get(); now.sent = day; delete now.code; kept.set(now); }
  const [b, s] = e.children, num = (x) => new Intl.NumberFormat(nums).format(x), at = (t, o) => t.replace(/\{(\w+)\}/g, (x, w) => o[w]);
  if (r.above === undefined) { b.textContent = ''; s.textContent = at(D.v.few, { need: num(r.need), n: num(r.players) }); } else { const line = r.above > 0 ? at(D.v.beat, { p: new Intl.NumberFormat(nums, { style: 'percent' }).format(r.above / 100) }) : ''; b.textContent = line; s.textContent = at(D.v.avg, { n: num(r.mean) }); told(line); }
  e.hidden = false;
}

/* the day */
const old = document.querySelector('.gz-old');
function start() {
  const now = today(), asked = +location.hash.slice(1); n = asked >= 1 && asked <= now && Number.isInteger(asked) ? asked : now; piece = pick(D.list, n); const [id, w, h, col] = piece;
  guess = year = answer = pending = null; done = false; app.classList.remove('gz-told', 'dated'); range.disabled = false; range.value = 620; out.textContent = small ? '····' : '?'; band.hidden = end.hidden = true; $('.gz-go').hidden = false; $('.gz-tap').hidden = false; mine.el.hidden = real.el.hidden = true; line.setAttribute('d', ''); map.jumpTo(HOME); ready();
  app.style.setProperty('--c', col); const im = $('.gz-pic img'); im.width = w; im.height = h; im.style.setProperty('--r', w / h); im.srcset = `/guess/${id}-s.webp ${Math.round(w * Math.min(1, 620 / Math.max(w, h)))}w, /guess/${id}-l.webp ${Math.round(w * Math.min(1, 1300 / Math.max(w, h)))}w`; im.sizes = '(max-width:860px) 100vw, 48vw'; im.src = `/guess/${id}-l.webp`;
  $('.gz-no b').textContent = `#${plain(n)}`; $('.gz-no time').textContent = new Intl.DateTimeFormat(D.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dateOf(n));
  const had = kept.get(), pts = had.pts || {}; $('.gz-no span').textContent = n === now && had.last === now - 1 && had.run ? `${T.streak}: ${plain(had.run)}` : '';
  const past = []; for (let k = now; k > Math.max(0, now - 30); k--) if (k !== n) past.push(k); old.hidden = !past.length;
  old.querySelector('ol').innerHTML = past.map((k) => `<li><a href="#${k}"><img src="/guess/${pick(D.list, k)[0]}-s.webp" alt="" loading="lazy" decoding="async"><b>#${plain(k)}${pts[k] === undefined ? '' : `<i>${plain(pts[k])}</i>`}</b></a></li>`).join('');
  clearInterval(timer); const next = $('.gz-next'); next.hidden = n !== now;
  if (n === now) { const clock = () => { if (today() !== now) { clearInterval(timer); return location.hash || done ? (next.innerHTML = `<a class="btn go" href="${D.url}">${T.play}</a>`) : start(); } const s = Math.floor(midnight() / 1000); $('b', next).textContent = [s / 3600, (s / 60) % 60, s % 60].map((v) => plain(Math.floor(v)).padStart(2, plain(0))).join(':'); }; clock(); timer = setInterval(clock, 1000); }
  const k = kept.get(); if (n === now && k.last === n && k.was) { [guess, year] = k.was; range.value = Math.round(spotOf(year) * 1000); out.textContent = yearText(year); app.classList.add('dated'); place(mine, guess); $('.gz-tap').hidden = true; load().then((a) => { answer = a; reveal(false); }, () => {}); }
}
addEventListener('hashchange', () => { start(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
start();
