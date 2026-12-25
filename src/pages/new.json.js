// What the email about new pages is made from (backend/community, function `notify`): the newest films, articles and discoveries. Shorts are left out, and so is a film until it is out: its letter goes with the first publishing after that.
import { films, news, articles, text, abs, opened } from '../lib/content.js';
import { picOf, hero } from '../data/pictures.js';
import { site } from '../data/langs.js';
const og = (p) => (p ? `${site}/photo/og-${p}.jpg` : null), both = (f) => ({ ar: f('ar'), en: f('en') });
export const GET = () => new Response(JSON.stringify([
  ...films.filter(opened).map((v) => ({ id: `film/${v.slug}`, kind: 'film', date: v.date, image: og(hero[v.slug]), ...both((l) => ({ title: text(v, l).title, dek: text(v, l).dek, url: abs(l, `films/${v.slug}/`) })) })),
  ...articles.map((a) => ({ id: `article/${a.slug}`, kind: 'article', date: a.date, image: og(picOf(a)), ...both((l) => ({ title: a[l].title, dek: a[l].dek, url: abs(l, `articles/${a.slug}/`) })) })),
  ...news.map((n) => ({ id: `news/${n.slug}`, kind: 'news', date: n.date, image: og(picOf(n)), ...both((l) => ({ title: n[l].title, dek: n[l].dek, url: abs(l, `news/${n.slug}/`) })) })),
].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 60)), { headers: { 'Content-Type': 'application/json' } });
