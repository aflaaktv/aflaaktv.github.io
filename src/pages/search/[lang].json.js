import { videos, news, articles, full, text } from '../../lib/content.js';
import { langs, href } from '../../data/langs.js';
import { ui } from '../../data/ui.js';
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export function GET({ params: { lang } }) {
  const own = full.includes(lang) ? lang : 'en', u = ui[lang];
  const flat = (s) => s.replace(/\[[a-z0-9]+\]|## /g, '').replace(/\s+/g, ' ');
  const rows = videos.map((v) => { const t = text(v, lang); return [t.title, href(lang, `films/${v.slug}/`), v.kind === 'film' ? u.films : u.shorts, t.full ? t.dek + ' ' + flat(v[lang].body) : t.paras.join(' ') + ' ' + t.chapters.map((c) => c.label).join(' ')]; });
  for (const n of news) rows.push([n[own].title, href(own, `news/${n.slug}/`), u.news, n[own].dek + ' ' + flat(n[own].body)]);
  for (const n of articles) rows.push([n[own].title, href(own, `articles/${n.slug}/`), u.articles, n[own].dek + ' ' + flat(n[own].body)]);
  if (full.includes(lang)) for (const v of videos) for (const c of v[lang].claims) rows.push([c[0], href(lang, `films/${v.slug}/`), u.evidence, c[2]]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
