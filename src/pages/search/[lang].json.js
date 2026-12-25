import { videos, news, articles, best, text } from '../../lib/content.js';
import { langs, href } from '../../data/langs.js';
import { ui } from '../../data/ui.js';
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export function GET({ params: { lang } }) {
  const u = ui[lang];
  const flat = (s) => s.replace(/ *\[[a-z0-9]+\]|## /g, '').replace(/\s+/g, ' ');
  const rows = videos.map((v) => { const t = text(v, lang); return [t.title, href(lang, `films/${v.slug}/`), v.kind === 'film' ? u.films : u.shorts, t.full ? t.dek + ' ' + flat(v[lang].body) : t.paras.join(' ') + ' ' + t.chapters.map((c) => c.label).join(' ')]; });
  for (const [n, own] of news.map((n) => [n, best(n, lang)])) rows.push([n[own].title, href(own, `news/${n.slug}/`), u.news, n[own].dek + ' ' + flat(n[own].body)]);
  for (const [n, own] of articles.map((n) => [n, best(n, lang)])) rows.push([n[own].title, href(own, `articles/${n.slug}/`), u.articles, n[own].dek + ' ' + flat(n[own].body)]);
  for (const v of videos) if (v[lang]?.body) for (const c of v[lang].claims) rows.push([c[0], href(lang, `films/${v.slug}/`), u.evidence, c[2]]);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
}
