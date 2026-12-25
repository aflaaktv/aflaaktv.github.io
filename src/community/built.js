// Which posts have a page of their own already (made with the site, src/community/pages.js). A post of the last minutes has none yet and is reached inside the community's page.
import { lang } from './core.js';
let pages = {};
export async function built() { if (globalThis.AFLAAK_PREVIEW) return; try { const r = await fetch('/community/p/list.json', { signal: AbortSignal.timeout(4000) }); if (r.ok) pages = (await r.json()).pages ?? {}; } catch {} }
export function pageOf(id) { const l = Object.hasOwn(pages, id) && pages[id]; if (!Array.isArray(l)) return null; const c = l.includes(lang()) ? lang() : l[0]; return `${c === 'ar' ? '/ar' : ''}/community/p/${+id}/`; }
