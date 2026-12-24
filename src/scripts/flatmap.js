// A flat map without 3D graphics, for browsers where the globe cannot run: same pictures, same pins, drawn with plain images.
// It answers to the few calls that map.js makes, by the names that the globe's library uses.
export const flat = true;
export const setWorkerUrl = () => {};
const mx = (lng) => (lng + 180) / 360, my = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const lngOf = (x) => x * 360 - 180, latOf = (y) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI, S = 512;
const el = (c) => { const d = document.createElement('div'); d.className = c; return d; };

export class Map {
  constructor(o) {
    this.box = o.container; this.min = o.minZoom; this.max = o.maxZoom; this.ears = {}; this.marks = new Set(); this.tiles = new globalThis.Map(); this.images = {}; this.names = []; this.raf = 0; this.anim = 0;
    this.scrollZoom = { setWheelZoomRate: () => {} };
    this.sources = o.style.layers.filter((l) => l.source).map((l) => { const s = o.style.sources[l.source]; return { id: l.source, url: s.tiles[0], lo: s.minzoom ?? 0, hi: s.maxzoom, from: l.minzoom ?? 0, b: s.bounds && [mx(s.bounds[0]), my(s.bounds[3]), mx(s.bounds[2]), my(s.bounds[1])] }; });
    this.root = el('maplibregl-canvas-container flatmap'); this.sheet = el('sheet'); this.over = el('names'); this.root.append(this.sheet, this.over); this.root.tabIndex = 0; this.root.setAttribute('role', 'region'); this.root.setAttribute('aria-label', o.locale['Map.Title']); this.box.append(this.root);
    [this.x, this.y, this.z] = [mx(o.center[0]), my(o.center[1]), o.zoom]; this.hands(); new ResizeObserver(() => this.set()).observe(this.box); this.set();
    setTimeout(() => this.fire('load'));
  }
  on(n, f) { (this.ears[n] ??= []).push(f); return this; }
  once(n, f) { const g = (e) => { this.ears[n] = this.ears[n].filter((x) => x !== g); f(e); }; return this.on(n, g); }
  fire(n) { for (const f of [...(this.ears[n] ?? [])]) f({ type: n }); }
  getZoom() { return this.z; }
  getCenter() { return { lng: lngOf(this.x), lat: latOf(this.y) }; }
  setMaxZoom(v) { this.max = v; }
  setProjection() {}
  addSource(id, s) { this.names = s.data.features.map((f) => ({ el: this.images[f.properties.c], z: f.properties.z, x: mx(f.geometry.coordinates[0]), y: my(f.geometry.coordinates[1]) })).sort((a, b) => a.z - b.z); for (const n of this.names) this.over.append(n.el); }
  addImage(id, data) { const c = document.createElement('canvas'); c.width = data.width; c.height = data.height; c.getContext('2d').putImageData(data, 0, 0); c.style.width = `${data.width / 2}px`; this.images[id] = c; }
  addLayer() { this.set(); }
  /* the whole world always fills the frame */
  set(x = this.x, y = this.y, z = this.z) {
    const w = this.box.clientWidth, h = this.box.clientHeight, was = this.z; z = Math.max(this.min, Math.log2(Math.max(w, h) / S), Math.min(this.max, z)); const half = h / 2 / (S * 2 ** z);
    [this.x, this.y, this.z] = [x - Math.floor(x), Math.min(1 - half, Math.max(half, y)), z]; this.fire('move'); if (z !== was) this.fire('zoom'); this.raf ||= requestAnimationFrame(() => { this.raf = 0; this.draw(); });
  }
  at(x, y) { const s = S * 2 ** this.z; let dx = x - this.x; dx -= Math.round(dx); return [dx * s + this.box.clientWidth / 2, (y - this.y) * s + this.box.clientHeight / 2]; }
  draw() {
    const w = this.box.clientWidth, h = this.box.clientHeight, s = S * 2 ** this.z, want = new Set(), px = this.x * s - w / 2, py = this.y * s - h / 2;
    const add = (src, L, order) => {
      const n = 2 ** L, t = s / n; let [x0, y0, x1, y1] = [Math.floor(px / t), Math.floor(py / t), Math.floor((px + w) / t), Math.floor((py + h) / t)]; if (src.b) { x0 = Math.max(x0, Math.floor(src.b[0] * n + 0.01)); y0 = Math.max(y0, Math.floor(src.b[1] * n + 0.01)); x1 = Math.min(x1, Math.ceil(src.b[2] * n - 0.01) - 1); y1 = Math.min(y1, Math.ceil(src.b[3] * n - 0.01) - 1); }
      for (let x = x0; x <= x1; x++) for (let y = Math.max(0, y0); y <= Math.min(n - 1, y1); y++) {
        const k = `${src.id}/${L}/${x}/${y}`; want.add(k); let i = this.tiles.get(k);
        if (!i) { i = new Image(); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.style.zIndex = order; i.onload = () => { i.ok = true; i.style.opacity = 1; this.sweep(); }; i.onerror = () => { i.ok = true; i.style.display = 'none'; }; i.src = src.url.replace('{z}', L).replace('{x}', ((x % n) + n) % n).replace('{y}', y); this.tiles.set(k, i); this.sheet.append(i); }
        i.box = [x / n, y / n, 1 / n];
      }
    };
    this.sources.forEach((src, k) => { if (this.z < src.from) return; const L = Math.min(src.hi, Math.max(src.lo, Math.round(this.z))); if (!k && L > 1) add(src, L - 2, 0); add(src, L, 1 + k * 4 + (L - src.lo)); });
    this.want = want;
    for (const i of this.tiles.values()) { const a = Math.floor(i.box[0] * s - px), b = Math.floor(i.box[1] * s - py), c = Math.ceil((i.box[0] + i.box[2]) * s - px), d = Math.ceil((i.box[1] + i.box[2]) * s - py); i.style.transform = `translate(${a}px,${b}px)`; i.style.width = `${c - a}px`; i.style.height = `${d - b}px`; }
    for (const m of this.marks) m.place(); this.sweep();
    const put = [], show = this.z >= 1.6 && this.z < 7.5;
    for (const n of this.names) { let [x, y] = this.at(n.x, n.y); const a = n.el.width / 4 + 4, b = 16, ok = show && this.z >= n.z && x > -a && x < w + a && y > 0 && y < h && !put.some((p) => Math.abs(p[0] - x) < p[2] + a && Math.abs(p[1] - y) < p[3] + b); n.el.style.display = ok ? '' : 'none'; if (ok) { put.push([x, y, a, b]); n.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`; } }
  }
  /* pictures of the old zoom stay until the new ones are there */
  sweep() { if (![...this.want ?? []].every((k) => this.tiles.get(k)?.ok)) { if (this.tiles.size < 160) return; } for (const [k, i] of this.tiles) if (!this.want.has(k)) { i.remove(); this.tiles.delete(k); } }
  run(ms, f) { cancelAnimationFrame(this.anim); const t0 = performance.now(), go = (t) => { const k = ms ? Math.min(1, (t - t0) / ms) : 1; f(k < 0 ? 0 : k); if (k < 1) this.anim = requestAnimationFrame(go); else { this.anim = 0; this.fire('moveend'); } }; this.anim = requestAnimationFrame(go); }
  halt() { if (this.anim) { cancelAnimationFrame(this.anim); this.anim = 0; this.fire('moveend'); } }
  jumpTo(o) { this.halt(); this.set(mx(o.center[0]), my(o.center[1]), o.zoom); }
  zoomIn() { this.about(1); } zoomOut() { this.about(-1); }
  about(d, p = [this.box.clientWidth / 2, this.box.clientHeight / 2], ms = 260) { const z0 = this.goal && this.anim ? this.goal : this.z; this.goal = Math.min(this.max, z0 + d); const from = this.z, to = this.goal; this.run(calm ? 0 : ms, (k) => this.zoomAt(from + (to - from) * k * (2 - k), p)); }
  zoomAt(z, [a, b]) { const w = this.box.clientWidth / 2, h = this.box.clientHeight / 2, s = S * 2 ** this.z, X = this.x + (a - w) / s, Y = this.y + (b - h) / s; z = Math.min(this.max, Math.max(this.min, Math.log2(Math.max(w, h) * 2 / S), z)); const t = S * 2 ** z; this.set(X - (a - w) / t, Y - (b - h) / t, z); }
  /* the smooth path of van Wijk and Nuij: out, across and in again */
  flyTo(o) {
    this.goal = 0; const z1 = Math.min(this.max, o.zoom ?? this.z), off = o.offset ?? [0, 0], s1 = S * 2 ** z1, x0 = this.x, y0 = this.y, z0 = this.z; let x1 = mx(o.center[0]) - off[0] / s1; const y1 = my(o.center[1]) - off[1] / s1; x1 -= Math.round(x1 - x0);
    const W = this.box.clientWidth, w0 = W / (S * 2 ** z0), w1 = W / s1, u = Math.hypot(x1 - x0, y1 - y0), r = o.curve ?? 1.4, r2 = r * r; let len, pos;
    if (u < 1e-9 || W <= 0) { len = Math.abs(Math.log(w1 / w0)) / r; pos = (k) => [0, w0 * (w1 / w0) ** k]; } else {
      const b = (i) => ((i ? w1 * w1 - w0 * w0 : w1 * w1 - w0 * w0) + (i ? -1 : 1) * r2 * r2 * u * u) / (2 * (i ? w1 : w0) * r2 * u), R = (i) => Math.log(Math.sqrt(b(i) ** 2 + 1) - b(i)), a = R(0), c = R(1); len = (c - a) / r;
      pos = (k) => { const s = k * len * r; return [(w0 / r2) * (Math.cosh(a) * Math.tanh(s + a) - Math.sinh(a)) / u, (w0 * Math.cosh(a)) / Math.cosh(s + a)]; };
    }
    const ms = calm ? 0 : Math.min(o.maxDuration ?? 5200, o.duration ?? Math.max(300, Math.abs(len) * 900)), hold = this.max; this.max = 22;
    this.run(ms, (k) => { const e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; if (k === 1) { this.max = Math.max(hold, z1); this.set(x1, y1, z1); return; } const [g, w] = pos(e); this.set(x0 + (x1 - x0) * g, y0 + (y1 - y0) * g, Math.log2(W / w / S)); });
  }
  hands() {
    const r = this.root, P = new globalThis.Map(); let last = null, tap = 0;
    const where = (e) => { const b = this.box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    r.addEventListener('pointerdown', (e) => { if (e.target.closest('.mk') || e.button) return; this.halt(); this.goal = 0; r.setPointerCapture(e.pointerId); P.set(e.pointerId, where(e)); last = null; });
    r.addEventListener('pointermove', (e) => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, where(e)); const q = [...P.values()], c = q.length > 1 ? [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2] : q[0], d = q.length > 1 ? Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) : 0; if (last) { const s = S * 2 ** this.z; this.set(this.x - (c[0] - last[0]) / s, this.y - (c[1] - last[1]) / s); if (d && last[2]) this.zoomAt(this.z + Math.log2(d / last[2]), c); } last = [...c, d]; });
    const up = (e) => { if (!P.delete(e.pointerId)) return; last = null; this.fire('moveend'); }; r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up);
    r.addEventListener('dblclick', (e) => { if (!e.target.closest('.mk')) this.about(1.2, where(e)); });
    r.addEventListener('wheel', (e) => { e.preventDefault(); this.halt(); this.goal = 0; this.zoomAt(this.z - (e.deltaY * (e.deltaMode ? 30 : 1)) / 260, where(e)); }, { passive: false });
    r.addEventListener('keydown', (e) => { if (e.target !== r) return; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { const s = S * 2 ** this.z, x = this.x, y = this.y; this.run(calm ? 0 : 200, (t) => this.set(x + (k[0] * 120 * t) / s, y + (k[1] * 120 * t) / s)); } else if (e.key === '+' || e.key === '=') this.about(1); else if (e.key === '-') this.about(-1); else return; e.preventDefault(); });
  }
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export class Marker {
  constructor(o) { this.el = o.element; this.o = [0, 0]; }
  setLngLat([a, b]) { this.x = mx(a); this.y = my(b); this.place(); return this; }
  setOffset(o) { this.o = o; this.place(); return this; }
  addTo(m) { this.m = m; m.marks.add(this); m.root.append(this.el); this.place(); return this; }
  place() { if (!this.m) return; const [x, y] = this.m.at(this.x, this.y); this.el.style.transform = `translate(-50%,-50%) translate(${(x + this.o[0]).toFixed(1)}px,${(y + this.o[1]).toFixed(1)}px)`; }
}
