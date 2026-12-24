import { videos, news, full, text } from './content.js';
import { href } from '../data/langs.js';
import { hero } from '../data/pictures.js';
// Stories grouped by where they happened; places closer than about 600 km share one pin.
export function places(lang) {
  const own = full.includes(lang) ? lang : 'en', groups = [];
  const items = [...videos.map((v) => ({ p: v.place, t: text(v, lang).title, u: href(lang, `films/${v.slug}/`), y: v.year, pic: hero[v.slug], film: v.kind === 'film' })), ...news.map((v) => ({ p: v.place, t: v[own].title, u: href(own, `news/${v.slug}/`), y: v.year, pic: hero[v.slug], news: true }))].filter((x) => x.p);
  for (const it of items) { const g = groups.find((g) => Math.hypot(g.p[0] - it.p[0], g.p[1] - it.p[1]) < 5.5); g ? g.items.push(it) : groups.push({ p: it.p, items: [it] }); }
  for (const g of groups) g.items.sort((a, b) => (b.film ? 1 : 0) - (a.film ? 1 : 0) || a.y - b.y);
  return groups.sort((a, b) => b.items.length - a.items.length);
}
