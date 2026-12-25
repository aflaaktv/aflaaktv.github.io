// Which posts have a page of their own already (made with the site, src/community/pages.js). A post of the last minutes has none yet and is reached inside the community's page.
import { lang } from './core.js';
// Those pages are in English and Arabic: a reader in another language opens the post inside the community's page in that language (null here), and `any` gives the page to share.
let pages = {};
export async function built() { if (globalThis.AFLAAK_PREVIEW) return; try { const r = await fetch('/community/p/list.json', { signal: AbortSignal.timeout(4000) }); if (r.ok) pages = (await r.json()).pages ?? {}; } catch {} }
export function pageOf(id, any = false) { if (!any && !['en', 'ar'].includes(lang())) return null; const l = Object.hasOwn(pages, id) && pages[id]; if (!Array.isArray(l)) return null; const c = l.includes(lang()) ? lang() : l[0]; return `${c === 'ar' ? '/ar' : ''}/community/p/${+id}/`; }
