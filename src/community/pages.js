// The community's live posts, articles and film suggestions, read while the site is being built, so that each has a page of its own for search engines and for sharing.
// Only what every visitor may read comes here: the same address and the same rules as the visitor's own browser. Nothing of it is kept in the repository.
// AFLAAK_POSTS=file.json builds with invented posts, for a test. Where the service can't be reached the build stops on GitHub, so that the site that is up stays as it is; on another computer it goes on without posts.
import { community } from './config.js';
const { url, key } = community, PER = 500;
const get = async (path) => { let last; for (let i = 0; i < 4; i++) { try { const r = await fetch(url + '/rest/v1/' + path, { headers: { apikey: key }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); return await r.json(); } catch (e) { last = e; await new Promise((f) => setTimeout(f, 3000 * (i + 1))); } } throw last; };
async function load() {
  const env = globalThis.process?.env ?? {}; if (env.AFLAAK_POSTS) return JSON.parse((await import('node:fs')).readFileSync(env.AFLAAK_POSTS, 'utf8'));
  if (!community.open || !/^https:/.test(url)) return [];
  try {
    const all = []; for (let from = 0; ; from += PER) { const l = await get(`posts?select=id,kind,idea,film,size,article,sources,topic,title,body,lang,created_at,edited_at,replies,likes,author:profiles(id,handle,name,role,created_at),photos!photos_post_id_fkey(path,w,h,place,stored,want,small,alt,credit)&status=eq.live&order=id.desc&limit=${PER}&offset=${from}`); all.push(...l); if (l.length < PER) break; }
    const ar = new Map(); for (let from = 0; ; from += PER) { const l = await get(`translations?select=post_id,src,title,body&lang=eq.ar&post_id=not.is.null&order=post_id&limit=${PER}&offset=${from}`); for (const x of l) ar.set(x.post_id, x); if (l.length < PER) break; }
    const talk = []; for (let from = 0; ; from += PER) { const l = await get(`comments?select=id,post_id,parent,body,created_at,edited_at,author:profiles(id,handle,name,role)&status=eq.live&post_id=not.is.null&order=id&limit=${PER}&offset=${from}`); talk.push(...l); if (l.length < PER) break; }
    const under = new Map(); for (const c of talk) if (c.author) under.set(c.post_id, [...(under.get(c.post_id) ?? []), c]);
    // Members whose first contribution has not come up yet have no name to show; their posts wait for the next build.
    return all.filter((p) => p.author).map((p) => ({ ...p, said: under.get(p.id) ?? [], ar: p.author.role === 'mod' && p.lang !== 'ar' ? ar.get(p.id) ?? null : null }));
  } catch (e) { if (env.CI) throw new Error(`The community's posts could not be read: ${e.message}`); console.warn('built without the community\'s posts:', e.message); return []; }
}
const said = (p) => (p.title || p.body).replace(/\s+/g, ' ').trim(), cut = (t, n) => (t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t);
// One entry for a post: `langs` are the languages of the page around it in which it exists (its own, and Arabic for a post by the team that has a checked translation).
const shape = (p) => { const own = p.lang === 'ar' ? 'ar' : 'en', langs = [...new Set(p.ar ? [own, 'ar'] : [own])], photos = (p.photos ?? []).filter((f) => f.stored === 'photos' && f.want === 'live').sort((a, b) => a.place - b.place).map((f) => { const src = `${url}/storage/v1/object/public/photos/${f.path}`; return { w: f.w, h: f.h, src, thumb: f.small ? src.replace(/\.jpg$/, '-s.jpg') : src, alt: f.alt ?? '', credit: f.credit ?? '' }; }); return { ...p, langs, photos }; };
// A new account earns its place in search engines: three days here and three texts that stand. Until then its pages open for everyone but ask search engines to pass by, so that nobody opens accounts to plant links.
const known = (l) => { const n = new Map(), add = (a) => a && n.set(a.id ?? a.handle, (n.get(a.id ?? a.handle) ?? 0) + 1); for (const p of l) { add(p.author); for (const c of p.said ?? []) add(c.author); } return (p) => p.author.role === 'mod' || (Date.now() - new Date(p.author.created_at ?? 0) > 3 * 864e5 && n.get(p.author.id ?? p.author.handle) >= 3); };
let kept; export const posts = () => (kept ??= load().then((l) => { const old = known(l); return l.map((p) => ({ ...shape(p), said: p.said ?? [], known: old(p) })); }));
export const textIn = (p, lang) => (lang === 'ar' && p.ar ? { ...p.ar, lang: 'ar' } : { title: p.title, body: p.body, lang: p.lang });
// The five newest posts with every translation there is, for the home pages.
let new5; export const newest = () => (new5 ??= posts().then(async (l) => {
  const five = l.filter((p) => p.title || p.body).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 5), tr = new Map(five.map((p) => [p.id, p.tr ?? {}])); if (!five.length) return [];
  if (!globalThis.process?.env.AFLAAK_POSTS) try { for (const x of await get(`translations?select=post_id,lang,title,body&post_id=in.(${five.map((p) => +p.id).join()})&limit=1000`)) tr.get(x.post_id)[x.lang] = x; } catch (e) { console.warn('newest posts without translations:', e.message); }
  return five.map((p) => ({ ...p, tr: tr.get(p.id) }));
}));
export const headline = (t) => cut(said(t), 110) || 'AFLAAK';
export const summary = (t) => cut((t.title ? t.body : t.body).replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim(), 260);
// A line or two with nothing beside it is no page for a search engine, nor is one by a new account; it still has its address.
export const thin = (p) => !p.known || (!p.photos.length && !p.size && (p.title + p.body).replace(/https?:\/\/\S+/g, '').length < 120);
// What the pages hold, in one short mark: when it differs from the mark on the site, something was added, changed, hidden or deleted. Likes don't count, and comments have a list of their own below.
export async function state() { const { createHash } = await import('node:crypto'), l = (await posts()).map((p) => [p.id, p.edited_at, p.title, p.idea, p.film, p.author.name, p.author.handle, p.photos.map((f) => [f.src, f.alt, f.credit].join()), p.ar?.title ?? null, p.body.length, p.known]).sort((a, b) => a[0] - b[0]); return createHash('sha256').update(JSON.stringify(l)).digest('hex').slice(0, 24); }
// The comments a page holds (the first hundred), and a mark for each: a deleted, hidden or edited one has to leave its page soon, new ones can wait and come together.
export const MANY = 100; export const talk = (p) => p.said.slice(0, MANY);
export async function marks() { const { createHash } = await import('node:crypto'); return Object.fromEntries((await posts()).flatMap((p) => talk(p).map((c) => [c.id, createHash('sha256').update(c.body).digest('hex').slice(0, 8)]))); }
