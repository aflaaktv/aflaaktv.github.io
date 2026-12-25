// Counts one view when a page or a post has been open and in sight for five seconds, and shows the number. The server decides what counts: one visitor, one page, once a day.
import { community } from '../community/config.js';
const ask = (path, body) => fetch(`${community.url}/rest/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { apikey: community.key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const written = (n, l) => new Intl.NumberFormat(l === 'ar' ? 'ar-u-nu-latn' : l, { notation: n > 9999 ? 'compact' : 'standard' }).format(n);
export function count(what, done, still = () => true) {
  if (community.demo || navigator.webdriver) return; let left = 5, tick = setInterval(async () => {
    if (!still()) return clearInterval(tick); if (document.visibilityState !== 'visible' || document.prerendering || --left > 0) return;
    clearInterval(tick); const n = await ask('rpc/view', what); if (n > 0 && still()) done(n);
  }, 1000);
}
export async function views(el) {
  const show = (n) => { if (!(n > 0)) return; const t = written(n, document.documentElement.lang || 'en'); el.querySelector('b').textContent = t; el.setAttribute('aria-label', `${el.dataset.word}: ${t}`); el.setAttribute('role', 'text'); el.title = el.dataset.word; el.hidden = false; };
  count({ p_page: el.dataset.page }, show); show((await ask(`views?select=n&page=eq.${encodeURIComponent(el.dataset.page)}`))?.[0]?.n);
}
