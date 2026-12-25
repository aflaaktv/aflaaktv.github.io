// The site's motion: titles come in word by word, cards rise as the reader reaches them, evidence fills dot by dot, years count up.
// It uses the small part of anime.js (MIT, Julian Garnier) that lets the browser itself do the moving. Nothing moves for readers who ask for reduced motion.
import { waapi } from 'animejs/waapi';
const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !('animate' in root) || !CSS.supports('translate', '0');
const out = 'cubic-bezier(.2,.8,.2,1)', back = 'cubic-bezier(.3,1.7,.5,1)', whole = new WeakMap();
const run = (to, how, end) => to.length && waapi.animate(to, { ease: out, ...how, onComplete: (a) => { a.revert(); end?.(); } });
const join = (e) => { if (!whole.has(e)) return; if (e.querySelector('[data-w]')) e.textContent = whole.get(e); whole.set(e, e.textContent); };

// Words move, never letters: joined scripts would break. Languages without spaces move as whole lines. Foreign names inside a right-to-left title stay one piece, so their order holds.
export function pieces(text, rtl) {
  const list = []; let last = false;
  for (const w of text.trim().split(/[ \n\t]+/)) { const foreign = rtl && !/[\u0590-\u08ff\ufb1d-\ufefc]/.test(w); if (foreign && last) list[list.length - 1] += ' ' + w; else list.push(w); last = foreign; }
  return list;
}
function words(h) {
  const e = h.querySelector('a') ?? h; join(e); const text = e.textContent;
  if (h.dataset.l || e.children.length || /[\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff]/.test(text)) return [h];
  const tall = h.offsetHeight, list = pieces(text, getComputedStyle(h).direction === 'rtl').map((t) => { const s = document.createElement('span'); s.dataset.w = ''; s.style.display = 'inline-block'; s.textContent = t; return s; });
  whole.set(e, text); e.replaceChildren(...list.flatMap((s, i) => (i ? [' ', s] : [s])));
  if (h.offsetHeight !== tall) { join(e); return [h]; } // the lines would break elsewhere
  return list;
}
// The title, then the line under it, then the buttons.
export function intro(say, wait = 0) {
  if (calm || !say?.children.length) return; const [h, ...rest] = say.children, w = words(h), step = Math.min(120, 800 / w.length);
  run(w, { opacity: ['0', '1'], translate: ['0 .75em', '0 0'], duration: 800, delay: (e, i) => wait + i * step }, () => join(h.querySelector('a') ?? h));
  run(rest, { opacity: ['0', '1'], translate: ['0 40px', '0 0'], duration: 750, delay: (e, i) => wait + w.length * step + 80 + i * 150 });
}
function enter(list) {
  list.forEach((e, i) => { const wait = i * 120; e.removeAttribute('data-late');
    run([e], { opacity: ['0', '1'], translate: ['0 80px', '0 0'], duration: 850, delay: wait });
    run($$('.ph', e), { scale: ['1.25', '1'], duration: 1500, delay: wait });
    run($$('.level b', e), { scale: ['0', '1'], duration: 500, ease: back, delay: (b, k) => wait + 400 + k * 150 }); });
}
// From the first number with as many digits, so the line keeps its width.
export function step(text, k) { const d = text.match(/\d/g), lo = 10 ** (d.length - 1), v = String(Math.round(lo + (+d.join('') - lo) * (1 - (1 - k) ** 3))); let i = 0; return text.replace(/\d/g, () => v[i++]); }
function count(e) {
  const text = e.textContent, d = text.match(/\d/g); if (e.children.length || !d || d.length < 2 || d[0] === '0') return; let from;
  const tick = (now) => { from ??= now; const k = Math.min(1, (now - from) / 1300); e.textContent = k < 1 ? step(text, k) : text; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
const near = (list, how, then) => { const io = new IntersectionObserver((all) => { const now = all.filter((x) => x.isIntersecting).map((x) => x.target); now.forEach((e) => io.unobserve(e)); if (now.length) then(now); }, how); list.forEach((e) => io.observe(e)); };
export function motion(again) {
  if (calm) return;
  if (document.hidden) return document.addEventListener('visibilitychange', () => motion(true), { once: true }); // a page made ready in advance moves when it is opened
  const say = document.querySelector('.hero .say,.slide.on .say'), held = say?.firstElementChild && getComputedStyle(say.firstElementChild).opacity === '0';
  root.classList.add('mv'); if (held || again === true) intro(say); // a title that was already read does not leave again
  const late = $$('.doors a,.card,.stories li,.claims li,.text figure').filter((e) => e.getBoundingClientRect().top > innerHeight * 0.92);
  late.forEach((e) => (e.dataset.late = '')); near(late, { rootMargin: '0px 0px -10% 0px' }, enter);
  near($$('.hall b'), { threshold: 0.7 }, (l) => l.forEach(count));
}
