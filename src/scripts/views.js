// Counts one view when a page has been open and in sight for five seconds, and shows the number. The server decides what counts: one visitor, one page, once a day.
import { community } from '../community/config.js';
import { team } from './team.js';
const ask = (path, body, keepalive = false) => fetch(`${community.url}/rest/v1/${path}`, { keepalive, method: body ? 'POST' : 'GET', headers: { apikey: community.key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const written = (n, l) => new Intl.NumberFormat(l === 'ar' ? 'ar-u-nu-latn' : l, { notation: n > 9999 ? 'compact' : 'standard' }).format(n);
// A browser driven by a program, or one that says it only pretends to be one ("compatible;"), sees the numbers and adds nothing. So does a browser of the team.
const driven = () => navigator.webdriver || /compatible;/.test(navigator.userAgent) || team();
export function count(what, done, still = () => true) {
  if (community.demo || driven()) return; let left = 5, tick = setInterval(async () => {
    if (!still()) return clearInterval(tick); if (document.visibilityState !== 'visible' || document.prerendering || --left > 0) return;
    clearInterval(tick); const n = await ask('rpc/view', what); if (n > 0 && still()) done(n);
  }, 1000);
}
// A community post counts as soon as it is seen: half of it, or half the screen full of it, for one second, in a list or on its own page. What was seen goes out together. One visitor, one post, once a day: the server keeps count of that.
const sent = new Set(), ready = new Map(), marks = new WeakMap(); let eye, timer = 0;
async function post(last) {
  clearTimeout(timer); timer = 0; const some = [...ready].slice(0, 40); if (!some.length) return; for (const [id] of some) { ready.delete(id); sent.add(id); }
  if (ready.size) timer = setTimeout(post, 1500); const now = await ask('rpc/seen', { p_posts: some.map(([id]) => id) }, last === true); for (const x of now ?? []) for (const done of some.find(([id]) => id === x.id)?.[1] ?? []) done(x.n);
}
const add = (id, done) => { if (sent.has(id)) return; ready.set(id, [...(ready.get(id) ?? []), done]); if (ready.size >= 40) post(); else timer ||= setTimeout(post, 1500); };
function watch(list) {
  for (const e of list) {
    const m = marks.get(e.target); if (!m) continue; const on = e.isIntersecting && document.visibilityState === 'visible' && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= (e.rootBounds?.height ?? innerHeight) / 2);
    if (!on) { clearTimeout(m.wait); m.wait = 0; } else m.wait ||= setTimeout(() => { m.wait = 0; eye.unobserve(e.target); if (document.visibilityState !== 'visible') return eye.observe(e.target); marks.delete(e.target); add(m.id, m.done); }, 1000); // a tab that went away starts over
  }
}
export function sight(el, id, done) {
  if (community.demo || driven() || sent.has(+id) || !('IntersectionObserver' in globalThis)) return;
  if (!eye) {
    eye = new IntersectionObserver(watch, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] });
    // Leaving the page or the tab: what was seen goes out at once.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') post(true); });
    addEventListener('pagehide', () => post(true));
  }
  marks.set(el, { id: +id, done, wait: 0 }); eye.observe(el);
}
export async function views(el) {
  let top = -1; const show = (n) => { if (!(n > top)) return; top = n; el.querySelector('b').textContent = written(n, document.documentElement.lang || 'en'); el.classList.add('on'); };
  // An answer without a row is a page nobody has opened yet: a true zero. No answer at all shows nothing.
  count({ p_page: el.dataset.page }, show); const got = await ask(`views?select=n&page=eq.${encodeURIComponent(el.dataset.page)}`); if (got) show(got[0]?.n ?? 0);
}
