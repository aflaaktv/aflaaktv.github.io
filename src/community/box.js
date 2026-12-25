// The comment box under films, discoveries and articles. Reading is open; writing needs an account.
import { T, h, base, err, leave } from './core.js';
import { comments } from './parts.js';
export async function box(el) {
  const api = await service(), me = await api.me().catch(() => null), here = globalThis.AFLAAK_HERE ?? location.pathname, gate = () => { leave(`${base()}?back=${encodeURIComponent(here)}#/${api.signedIn() ? 'finish' : 'join'}`); };
  try { el.replaceChildren(await comments(api, me, { page: el.dataset.path }, { gate })); } catch (x) { el.replaceChildren(h('h2', {}, T().comments), h('p', { class: 'note' }, err(x))); }
}
export async function service() {
  if (window.top !== window && !globalThis.AFLAAK_PREVIEW) throw new Error('framed'); // never inside another site's page, where a press could be stolen
  const { community } = await import('./config.js'); return community.demo ? (await import('./demo.js')).api : (await import('./api.js')).api; }
