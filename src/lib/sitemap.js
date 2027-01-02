// One sitemap per language, listed by the index at /sitemap.xml.
// The old single file carried every hreflang alternate for every page:
// 12.6 MB for 3,018 pages, on its way to the 50 MB / 50,000 URL limit
// within weeks at ten articles a day in 44 languages. The alternates
// stay in each page's head, where Google reads them too.
import { videos, news, articles, newsMonths, text, claimLangs, tongues, newsLangs, articleLangs, abs, thumb, opened, online, posted } from './content.js';
import { langs } from '../data/langs.js';
import { speaks } from '../data/pages.js';
import { used, thin, latest } from '../data/atlas.js';
import { subjects } from '../data/subjects.js';
import { paths } from '../data/paths.js';
import { reading } from '../data/reading.js';
import { posts, thin as short } from '../community/pages.js';
import { support } from '../data/support.js';
import { community } from '../community/config.js';
import { clubs } from '../community/words.js';
import { economyLangs } from '../data/economy.js';
import { isIndexed } from '../data/indexed.js';
import gold from '../data/gold.json';
const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export async function sitemapEntries() {
  const all = langs.map((l) => l.code), out = [];
  const add = (path, codes, mod, extra = () => '') => { for (const c of codes.filter(isIndexed)) out.push({ lang: c, xml: `<url><loc>${abs(c, path)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}${extra(c)}</url>` }); };
  add('', all, [news[0].date, articles[0]?.date ?? ''].sort().pop()); add('films/', all, online(videos[0]));  add('map/', all, news[0].date); add('write/', all); add('support/', Object.keys(support)); add('guess/', all);
  add('travel/', all); for (const p of paths) add(`topics/${p.slug}/`, all, [...p.films, ...p.shorts, ...p.news, ...p.articles].map((v) => online(v)).sort().pop());
  for (const t of reading) add(t.to, t.tongues, t.items.map((x) => x.updated ?? x.date).sort().pop());
  add('encyclopedia/', all, latest()); for (const c of used) if (!thin(c)) add(`encyclopedia/${c}/`, all, latest(c));
  for (const s of subjects) add(`encyclopedia/${s.slug}/`, all, latest());
  add('news/', newsLangs, news[0].date); add('evidence/', claimLangs); for (const p of ['about', 'privacy', 'credits']) add(`${p}/`, speaks(p));
  if (community.open) { add('community/', clubs); for (const p of ['rules', 'terms', ...(community.removal ? ['remove'] : [])]) add(`community/${p}/`, speaks(p)); for (const p of await posts()) if (!short(p)) add(`community/p/${p.id}/`, [...new Set(p.langs)], (p.edited_at ?? p.created_at).slice(0, 10)); }
  for (const v of videos) add(`films/${v.slug}/`, all.filter((c) => !text(v, c).untranslated), v.updated ?? posted(v), (c) => { if (!opened(v)) return ''; const t = text(v, c); return `<video:video><video:thumbnail_loc>${thumb(v)}</video:thumbnail_loc><video:title>${x(t.title)}</video:title><video:description>${x((t.dek || v.en.dek).slice(0, 900))}</video:description><video:player_loc>https://www.youtube.com/embed/${v.yid}</video:player_loc><video:duration>${v.dur}</video:duration><video:publication_date>${v.date}</video:publication_date></video:video>`; });
  for (const n of news) add(`news/${n.slug}/`, tongues(n), n.updated ?? n.date);
  if (articles.length) add('articles/', articleLangs, articles[0].date);
  for (const n of articles) add(`articles/${n.slug}/`, tongues(n), n.updated ?? n.date);
  add('economy/gold-price/', economyLangs, gold.spot.at.slice(0, 10));
  for (const m of newsMonths) add(`news/archive/${m}/`, newsLangs);
  return out;
}
