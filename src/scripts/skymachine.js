import { sky } from './skydata.js';
const AR = { Sirius: 'الشعرى اليمانية', Canopus: 'سهيل', Arcturus: 'السماك الرامح', 'Rigil Kentaurus': 'رجل قنطورس', Vega: 'النسر الواقع', Capella: 'العيوق', Rigel: 'رِجل الجبار', Procyon: 'الشعرى الشامية', Achernar: 'آخر النهر', Betelgeuse: 'إبط الجوزاء', Altair: 'النسر الطائر', Aldebaran: 'الدبران', Spica: 'السماك الأعزل', Antares: 'قلب العقرب', Pollux: 'رأس التوأم', Fomalhaut: 'فم الحوت', Deneb: 'الذنب', Regulus: 'قلب الأسد', Adhara: 'العذارى', Alnilam: 'النظام' };
const D = Math.PI / 180, LAT = 29.979 * D;
export function skyMachine(root) {
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), range = root.querySelector('input'), yr = root.querySelector('.yr'), cap = root.querySelector('.cap');
  const ar = document.documentElement.lang === 'ar', more = root.dataset.more ? JSON.parse(root.dataset.more) : null; let S, year = +range.value, face = 's', goal = null, raf = 0;
  const label = (y) => (y < 0 ? root.dataset.bc : root.dataset.ad).replace('{n}', Math.abs(Math.round(y / 10) * 10 || 1));
  const color = (ci) => (ci < 0 ? '#bcd0ff' : ci < 0.4 ? '#eef2ff' : ci < 0.9 ? '#fff6e0' : ci < 1.4 ? '#ffd9a8' : '#ffb58a');
  function place() {
    const f = (year - S.y0) / S.step, i = Math.max(0, Math.min(S.mat.length - 2, Math.floor(f))), q = f - i, A = S.mat[i], B = S.mat[i + 1], M = A.map((a, k) => a * (1 - q) + B[k] * q), n = S.stars.length / 6, dt = year - 2000, eq = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { const o = k * 6, de0 = S.stars[o + 1] * D, ra = S.stars[o] * D + (S.stars[o + 4] * dt * D) / 3.6e6 / Math.max(0.05, Math.cos(de0)), de = de0 + (S.stars[o + 5] * dt * D) / 3.6e6, c = Math.cos(de), x = c * Math.cos(ra), y = c * Math.sin(ra), z = Math.sin(de); for (let r = 0; r < 3; r++) eq[k * 3 + r] = M[r * 3] * x + M[r * 3 + 1] * y + M[r * 3 + 2] * z; }
    return eq;
  }
  const idx = (nm) => +Object.keys(S.names).find((k) => S.names[k] === nm);
  function draw() {
    if (!S) return; const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W = (cv.width = r.width * k), H = (cv.height = r.height * k); if (!W) return;
    const eq = place(), al = idx('Alnilam'); let lst; if (face === 's') lst = Math.atan2(eq[al * 3 + 1], eq[al * 3]); else lst = -Math.PI / 2 - Math.asin(Math.sin(11 * D) / Math.cos(LAT)); // sun at RA 0, Dec 0, 11 degrees below the eastern horizon
    const small = W / k < 700, hor = H * (small ? 0.86 : 0.7), sc = small ? H / 78 : H / 92, az0 = face === 's' ? 180 : 90;
    const g = ctx.createLinearGradient(0, 0, 0, hor); if (face === 's') { g.addColorStop(0, '#03040a'); g.addColorStop(0.6, '#0a1420'); g.addColorStop(1, '#2b3a40'); } else { g.addColorStop(0, '#060a14'); g.addColorStop(0.55, '#1c2a3c'); g.addColorStop(0.85, '#8a5a4a'); g.addColorStop(1, '#e79a4e'); } ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor + 2);
    const n = eq.length / 3, X = new Float32Array(n), Y = new Float32Array(n), up = new Uint8Array(n), cL = Math.cos(LAT), sL = Math.sin(LAT);
    for (let i = 0; i < n; i++) { const x = eq[i * 3], y = eq[i * 3 + 1], z = eq[i * 3 + 2], ha = lst - Math.atan2(y, x), d = Math.asin(z), alt = Math.asin(Math.sin(d) * sL + Math.cos(d) * cL * Math.cos(ha)), az = Math.atan2(-Math.cos(d) * Math.sin(ha), Math.sin(d) * cL - Math.cos(d) * Math.cos(ha) * sL) / D; let da = ((az - az0 + 540) % 360) - 180; const A = alt / D; X[i] = W / 2 + da * Math.cos(alt * 0.85) * sc; Y[i] = hor - A * sc; up[i] = A > -3 && Math.abs(da) < 100 && A < 88 ? 1 : 0; }
    const hi = face === 's' ? ['Ori'] : ['Leo', 'Tau']; ctx.lineCap = 'round';
    for (const [id, c] of Object.entries(S.con)) { if (!hi.includes(id)) continue; ctx.strokeStyle = '#ffd98a'; ctx.globalAlpha = 0.28; ctx.lineWidth = k; ctx.beginPath(); for (let i = 0; i < c.length; i += 2) if (up[c[i]] && up[c[i + 1]] && Math.abs(X[c[i]] - X[c[i + 1]]) < W / 3) { ctx.moveTo(X[c[i]], Y[c[i]]); ctx.lineTo(X[c[i + 1]], Y[c[i + 1]]); } ctx.stroke(); }
    for (let i = 0; i < n; i++) if (up[i]) { const m = S.stars[i * 6 + 2], rad = Math.max(0.55, (5.6 - m) * 0.56) * k; ctx.globalAlpha = Math.min(1, Math.max(0.3, 1.15 - m * 0.16)); const tint = color(S.stars[i * 6 + 3]); if (m < 2.6) { const R = rad * 5, h = ctx.createRadialGradient(X[i], Y[i], 0, X[i], Y[i], R); h.addColorStop(0, tint + '80'); h.addColorStop(1, tint + '00'); ctx.fillStyle = h; ctx.fillRect(X[i] - R, Y[i] - R, 2 * R, 2 * R); } ctx.fillStyle = tint; ctx.beginPath(); ctx.arc(X[i], Y[i], rad, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#fff'; ctx.font = `${13 * k}px ${ar ? '"IBM Plex Sans Arabic",' : ''}"IBM Plex Sans Variable",sans-serif`; ctx.textAlign = 'left'; ctx.direction = 'ltr'; for (const [i, en] of Object.entries(S.names)) { const nm = ar ? AR[en] : en; if (nm && up[i] && S.stars[i * 6 + 2] < 1.6 && Y[i] < hor - 14 * k) ctx.fillText(nm, X[i] + 8 * k, Y[i] - 7 * k); }
    ctx.globalAlpha = 1; const G = '#050505'; ctx.fillStyle = G; ctx.fillRect(0, hor, W, H - hor);
    const built = year >= -2560, sph = year >= -2500; const tri = (x, w, h) => { ctx.beginPath(); ctx.moveTo(x - w / 2, hor + 1); ctx.lineTo(x, hor - h); ctx.lineTo(x + w / 2, hor + 1); ctx.fill(); };
    if (face === 's' && built) { const u = sc; tri(W * 0.5 - 27 * u, 15 * u, 9.4 * u); if (year >= -2530) tri(W * 0.5 - 12 * u, 14 * u, 9 * u); if (year >= -2500) tri(W * 0.5 + 1 * u, 7 * u, 4.3 * u); }
    if (face === 'e' && sph) { const u = sc * 0.62, x = W * 0.5, y = hor; ctx.beginPath(); ctx.moveTo(x - 7 * u, y + 1); ctx.lineTo(x - 6.4 * u, y - 7 * u); ctx.quadraticCurveTo(x - 5.6 * u, y - 13.500 * u, x, y - 14 * u); ctx.quadraticCurveTo(x + 5.600 * u, y - 13.500 * u, x + 6.400 * u, y - 7 * u); ctx.lineTo(x + 7 * u, y + 1); ctx.fill(); ctx.fillRect(x - 11 * u, y - 4 * u, 22 * u, 5 * u); }
    if (more) { const a = Math.round((hor - Y[al]) / sc); cap.textContent = face === 's' ? `${more[2]}. ${more[3].replace('{n}', a)}` : more[1]; }
  }
  function set(y) { year = y; range.value = y; yr.textContent = label(y); draw(); }
  function anim() { raf = 0; const d = goal - year; if (Math.abs(d) < 4 || matchMedia('(prefers-reduced-motion:reduce)').matches) { set(goal); return; } set(year + d * 0.07 + Math.sign(d) * 3); raf = requestAnimationFrame(anim); }
  range.oninput = () => { cancelAnimationFrame(raf); raf = 0; set(+range.value); };
  root.querySelectorAll('[data-y]').forEach((b) => (b.onclick = () => { goal = +b.dataset.y; raf ||= requestAnimationFrame(anim); }));
  root.querySelectorAll('[data-face]').forEach((b) => (b.onclick = () => { face = b.dataset.face; root.querySelectorAll('[data-face]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }));
  let dx = null; cv.onpointerdown = (e) => (dx = [e.clientX, year]); addEventListener('pointermove', (e) => { if (dx) set(Math.max(-10500, Math.min(2026, dx[1] + (e.clientX - dx[0]) * (document.documentElement.dir === 'rtl' ? -9 : 9)))); }, { passive: true }); addEventListener('pointerup', () => (dx = null)); addEventListener('pointercancel', () => (dx = null));
  new ResizeObserver(draw).observe(cv); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); sky().then((s) => { S = s; draw(); }); } }, { rootMargin: '600px' }).observe(root);
}
