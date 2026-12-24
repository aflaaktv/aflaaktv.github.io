// The interactive map: a globe of real satellite pictures that turns into a flat map as you dive in.
// Photo pins gather where they would overlap and part as you come closer; the strip below holds the same stories in order of time.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
// The globe needs 3D graphics. Without them (old phones, graphics switched off) or when its program cannot be fetched, a flat map takes its place.
const able = () => { if (new URLSearchParams(location.search).has('flat')) return false; try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; } };
const plain = () => import('./flatmap.js'), maplibregl = able() ? await import('maplibre-gl').catch(plain) : await plain();
const app = document.querySelector('.mapapp'), $ = (s) => app.querySelector(s), data = JSON.parse($('#mapdata').textContent);
const { items, earth, words: w, lang } = data, small = matchMedia('(max-width:860px)').matches, SIZE = small ? 50 : 62, DEEP = 13.3;
const digits = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rtl = document.documentElement.dir === 'rtl';
const lonlat = (x, y, z) => { const n = 2 ** z; return [(x / n) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI]; };
const boxOf = (x0, y0, x1, y1, z) => { const [a, d] = lonlat(x0, y0, z), [c, b] = lonlat(x1, y1, z); return [a, b, c, d]; };
const near = earth.r.map((r) => { const [x, y] = r.split('-').map(Number); return { id: r, b: boxOf(x, y, x + 1, y + 1, 7) }; });
const close = earth.s.map((s) => ({ id: s, b: boxOf(...s.split('-').map(Number), 11) }));
const within = (l, [lng, lat], pad = 0) => l.some(({ b }) => lng >= b[0] - pad && lng <= b[2] + pad && lat >= b[1] - pad && lat <= b[3] + pad);
const reach = (c) => (within(close, c, 0.02) ? 15 : within(near, c, 0.3) ? 11 : 7);  // how close the pictures stay sharp
const url = (p) => `${location.origin}/earth/${p}/{z}/{x}/{y}.webp`;

maplibregl.setWorkerUrl(new URL(workerUrl, location.href).href);
const src = { base: { type: 'raster', tiles: [url('b')], tileSize: 512, maxzoom: 5 } }, layers = [{ id: 'back', type: 'background', paint: { 'background-color': '#0a1a3c' } }, { id: 'base', type: 'raster', source: 'base', paint: { 'raster-fade-duration': 150 } }];
for (const r of near) { src['r' + r.id] = { type: 'raster', tiles: [url(`r/${r.id}`)], tileSize: 512, minzoom: 7, maxzoom: 9, bounds: r.b.map((v, i) => v + (i < 2 ? 1e-6 : -1e-6)) }; layers.push({ id: 'r' + r.id, type: 'raster', source: 'r' + r.id, minzoom: 6.2, paint: { 'raster-fade-duration': 250 } }); }
for (const s of close) { src['s' + s.id] = { type: 'raster', tiles: [url(`s/${s.id}`)], tileSize: 512, minzoom: 11, maxzoom: 13, bounds: s.b.map((v, i) => v + (i < 2 ? 1e-6 : -1e-6)) }; layers.push({ id: 's' + s.id, type: 'raster', source: 's' + s.id, minzoom: 10, paint: { 'raster-fade-duration': 250, 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 10.7, 1] } }); }

const box = $('.mapbox'), fit = () => Math.log2((Math.min(box.clientWidth * (small ? 1.22 : 1), (box.clientHeight - (small ? 250 : 190))) * Math.PI) / 512);
const HOME = () => ({ center: [30, small ? 24 : 22], zoom: fit(), pitch: 0, bearing: 0 });
const map = new maplibregl.Map({
  container: box, ...HOME(), minZoom: 0.4, maxZoom: 15.4, attributionControl: false, renderWorldCopies: true, maxPitch: 60, dragRotate: true, fadeDuration: 200, pixelRatio: Math.min(devicePixelRatio, 2),
  locale: { 'Map.Title': w.map }, style: { version: 8, projection: { type: 'globe' }, sources: src, layers, sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.9, 5, 0.6, 7, 0] } },
});
map.scrollZoom.setWheelZoomRate(1 / 300);
let flying = false, active = -1, topic = '', timer = 0, playing = false, wide = !!maplibregl.flat;
// If the globe never gets going, or its graphics stop for good, start again with the flat map.
const swap = () => { if (!wide || !maplibregl.flat) location.replace(`${location.pathname}?flat${location.hash}`); };
if (!maplibregl.flat) { const t = setTimeout(swap, 25000); let dead = 0; map.once('load', () => clearTimeout(t)); map.on('webglcontextlost', () => { dead = setTimeout(swap, 6000); }); map.on('webglcontextrestored', () => clearTimeout(dead)); } else $('[data-act=globe]').hidden = true;
const fly = (o) => { flying = true; map.setMaxZoom(15.4); map.flyTo({ curve: 1.5, speed: 1.1, maxDuration: 5200, ...o }); map.once('moveend', () => { flying = false; }); };
map.on('move', () => { if (!flying) { const c = map.getCenter(); map.setMaxZoom(Math.max(reach([c.lng, c.lat]), map.getZoom())); } });

/* names of countries, written by the browser in the visitor's language and drawn once each */
map.on('load', () => {
  box.classList.add('ready'); $('.world')?.remove(); $('.mapload').remove(); app.removeAttribute('aria-busy');
  let names; try { names = new Intl.DisplayNames([lang], { type: 'region' }); } catch { return; }
  const font = getComputedStyle(app).fontFamily, feats = [];
  for (const row of data.lands.split(' ')) {
    const [c, lng, lat, z] = row.split(','), t = names.of(c); if (!t || t === c) continue;
    const k = document.createElement('canvas'), x = k.getContext('2d'), f = `600 ${z < 2.6 ? 34 : 29}px ${font}`; x.font = f; k.width = Math.ceil(x.measureText(t).width) + 16; k.height = 56;
    x.font = f; x.textBaseline = 'middle'; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = '#06102699'; x.strokeText(t, k.width / 2, 28); x.fillStyle = '#ffffffe6'; x.fillText(t, k.width / 2, 28);
    map.addImage(c, x.getImageData(0, 0, k.width, k.height), { pixelRatio: 2 }); feats.push({ type: 'Feature', properties: { c, z: +z }, geometry: { type: 'Point', coordinates: [+lng, +lat] } });
  }
  map.addSource('lands', { type: 'geojson', data: { type: 'FeatureCollection', features: feats } });
  map.addLayer({ id: 'lands', type: 'symbol', source: 'lands', minzoom: 1.6, maxzoom: 7.5, filter: ['<=', ['get', 'z'], ['zoom']], layout: { 'icon-image': ['get', 'c'], 'icon-padding': 6, 'symbol-sort-key': ['get', 'z'] } });
});

/* pins */
const pins = items.map((it, i) => {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'mk'; el.innerHTML = '<i></i><b></b>'; const im = new Image(); im.src = `/photo/${it.pic}-400.webp`; im.alt = ''; im.style.objectPosition = it.at; el.prepend(im);
  el.onclick = (e) => { e.stopPropagation(); stop(); tap(i); };
  return { it, i, el, m: new maplibregl.Marker({ element: el, opacityWhenCovered: '0', subpixelPositioning: true }).setLngLat([it.p[1], it.p[0]]).addTo(map), at: [it.p[1], it.p[0], 0, 0], to: [it.p[1], it.p[0], 0, 0], group: [i], lead: true };
});
const world = (p, z) => { const s = 512 * 2 ** z, f = Math.sin((p[0] * Math.PI) / 180); return [((p[1] + 180) / 360) * s, (0.5 - Math.log((1 + f) / (1 - f)) / (4 * Math.PI)) * s]; };
const dist = (a, b, z) => { const p = world(a, z), q = world(b, z); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
let lastZ = -9, moving = 0;
function arrange(force) {
  const z = map.getZoom(); if (!force && Math.abs(z - lastZ) < 0.04) return; lastZ = z;
  const on = pins.filter((p) => !topic || p.it.topic === topic), groups = [];
  for (const p of [...on].sort((a, b) => (b.i === active) - (a.i === active) || (b.it.film - a.it.film) || a.i - b.i)) { const g = groups.find((g) => dist(g[0].it.p, p.it.p, z) < SIZE * 0.96); g ? g.push(p) : groups.push([p]); }
  for (const p of pins) { p.lead = false; p.group = [p.i]; p.el.hidden = !on.includes(p); }
  for (const g of groups) {
    const ring = g.length > 1 && z >= DEEP, lift = z >= 10.5 ? -SIZE * 0.84 : 0, R = Math.max(SIZE * 1.15, (SIZE * 0.6) / Math.sin(Math.PI / g.length));
    [...g].sort((a, b) => a.i - b.i).forEach((p, k) => { const a = (k / g.length) * 2 * Math.PI - Math.PI / 2; p.to = ring ? [p.it.p[1], p.it.p[0], Math.cos(a) * R, Math.sin(a) * R] : [g[0].it.p[1], g[0].it.p[0], 0, lift]; p.lead = ring || p === g[0]; p.group = ring ? [p.i] : g.map((q) => q.i); p.el.classList.toggle('stem', !!lift && !ring); p.el.classList.toggle('spot', ring && !k); p.el.style.setProperty('--dx', `${-p.to[2]}px`); p.el.style.setProperty('--dy', `${-p.to[3]}px`); });
  }
  for (const p of pins) { const n = p.group.length; p.el.classList.toggle('off', !p.lead); p.el.tabIndex = p.lead ? 0 : -1; p.lead ? p.el.removeAttribute('aria-hidden') : p.el.setAttribute('aria-hidden', 'true'); p.el.classList.toggle('on', p.i === active); p.el.lastChild.textContent = p.lead && n > 1 ? digits.format(n) : ''; p.el.setAttribute('aria-label', p.group.map((k) => items[k].t).join(' · ')); }
  if (!moving) moving = requestAnimationFrame(glide);
}
function glide() {
  moving = 0; let more = false;
  for (const p of pins) { let d = 0; p.at = p.at.map((v, k) => { const g = p.to[k] - v; const r = k < 2 ? Math.abs(g) * 512 * 2 ** lastZ / 360 : Math.abs(g); d = Math.max(d, r); return calm || r < 0.4 ? p.to[k] : v + g * 0.2; }); if (d > 0) { p.m.setLngLat([p.at[0], p.at[1]]); p.m.setOffset([p.at[2], p.at[3]]); } if (d >= 0.4) more = true; }
  if (more) moving = requestAnimationFrame(glide);
}
map.on('zoom', () => arrange()); arrange(true);
function tap(i) {
  const g = pins[i].group; if (g.length < 2) return select(i);
  const P = g.map((k) => items[k].p), la = P.map((p) => p[0]), lo = P.map((p) => p[1]), b = [Math.min(...lo), Math.min(...la), Math.max(...lo), Math.max(...la)], c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], z = map.getZoom();
  // come close enough for the farthest two to stand apart, but never past what the pictures can show
  let far = 0; for (const p of P) for (const q of P) far = Math.max(far, dist(p, q, 0)); const want = far ? Math.log2(((small ? 0.5 : 0.42) * Math.min(box.clientWidth, box.clientHeight)) / far) : 20;
  card(-1); fly({ center: want > 13 ? [items[i].p[1], items[i].p[0]] : c, zoom: Math.min(14.2, Math.max(want, z + 1.2)) });
}

/* the open story */
const sheet = $('.story'), strip = $('.tline'), cards = [...strip.querySelectorAll('button')];
function card(i) {
  active = i; sheet.hidden = i < 0; cards.forEach((c, k) => { c.setAttribute('aria-current', k === i); }); if (i < 0) { arrange(true); return; }
  const it = items[i], a = sheet.querySelector('a'), im = sheet.querySelector('img'); a.href = it.u; im.src = `/photo/${it.pic}-800.webp`; im.style.objectPosition = it.at; sheet.querySelector('small').textContent = `${it.k} · ${it.y}`; const s = sheet.querySelector('strong'); s.textContent = it.t; s.lang = it.l; sheet.querySelector('span').textContent = it.v;
  const c = cards[i], r = c.getBoundingClientRect(), q = strip.getBoundingClientRect(); strip.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, behavior: calm ? 'auto' : 'smooth' }); arrange(true);
}
// a place known only roughly is shown from farther away
const fine = (p) => Math.max(...p.map((v) => (String(v).split('.')[1] ?? '').length));
function select(i, o = {}) { const it = items[i], c = [it.p[1], it.p[0]], r = reach(c), d = fine(it.p); card(i); history.replaceState(null, '', '#at-' + it.id); fly({ center: c, zoom: d < 2 ? (r > 9 ? 6.6 : 4.6) : r > 14 ? (d < 3 ? 11.6 : 13.7) : r > 9 ? 8.6 : 4.8, offset: small ? [0, -60] : [rtl ? -150 : 150, -40], ...o }); }
const shown = () => items.map((_, k) => k).filter((k) => !topic || items[k].topic === topic);
const step = (d) => { const l = shown(), k = l.indexOf(active); select(l[k < 0 ? (d > 0 ? 0 : l.length - 1) : (k + d + l.length) % l.length]); };
cards.forEach((c, k) => (c.onclick = () => { stop(); select(k); }));
sheet.querySelector('.x').onclick = () => { stop(); card(-1); history.replaceState(null, '', location.pathname); };
app.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => { stop(); step(+b.dataset.step); }));
/* travel through time: every story in order, one after the other */
const play = $('.play'); function stop() { playing = false; clearTimeout(timer); play.setAttribute('aria-pressed', 'false'); }
const go = () => { const l = shown(); if (!playing) return; if (active === l.at(-1)) return stop(); step(1); map.once('moveend', () => { if (playing) timer = setTimeout(go, 4200); }); };
play.onclick = () => { if (playing) return stop(); playing = true; play.setAttribute('aria-pressed', 'true'); if (active === shown().at(-1)) active = -1; go(); };
for (const e of ['mousedown', 'touchstart', 'wheel']) box.addEventListener(e, (x) => { if (!x.target.closest('.mk')) stop(); }, { passive: true });
/* topics and buttons */
app.querySelectorAll('[data-topic]').forEach((b) => (b.onclick = () => { stop(); topic = b.dataset.topic; app.querySelectorAll('[data-topic]').forEach((x) => x.setAttribute('aria-pressed', x === b)); cards.forEach((c, k) => { c.parentElement.hidden = topic && items[k].topic !== topic; }); if (active >= 0 && topic && items[active].topic !== topic) card(-1); arrange(true); if (topic) { const P = shown().map((k) => items[k].p); if (P.length) { const c = P.reduce((a, p) => [a[0] + p[1] / P.length, a[1] + p[0] / P.length], [0, 0]); if (P.every((p) => Math.abs(p[1] - c[0]) < 12)) fly({ center: c, zoom: 5.4 }); else whole(); } } }));
$('[data-act=in]').onclick = () => { stop(); map.zoomIn(); }; $('[data-act=out]').onclick = () => { stop(); map.zoomOut(); };
$('[data-act=world]').onclick = () => { stop(); card(-1); whole(); };
const whole = (o) => fly({ ...HOME(), ...(wide ? { zoom: flat() } : {}), ...o });
const flat = () => Math.max(0.4, Math.log2(box.clientWidth / 512));
$('[data-act=globe]').onclick = (e) => { wide = !wide; map.setProjection({ type: wide ? 'mercator' : 'globe' }); e.currentTarget.setAttribute('aria-pressed', !wide); if (map.getZoom() < 4) whole(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden && !document.querySelector('dialog[open]')) card(-1); });
const open = () => { const k = items.findIndex((i) => '#at-' + i.id === decodeURIComponent(location.hash)); if (k >= 0) select(k); return k >= 0; };
map.once('load', () => { if (open()) return; if (wide) map.jumpTo({ ...HOME(), zoom: flat() }); else if (!calm) { map.jumpTo({ center: [-40, 10], zoom: fit() - 0.5 }); whole({ duration: 2600, curve: 1 }); } }); addEventListener('hashchange', open);

