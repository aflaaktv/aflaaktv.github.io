// What the search reads (src/scripts/search.js), one file for each language: title, address, kind, text, photo, subjects, state of the evidence, day, English title.
import { videos, text, best } from '../../lib/content.js';
import { langs, href } from '../../data/langs.js';
import { ui } from '../../data/ui.js';
import { pages } from '../../data/pages.js';
import { atlas, entries } from '../../data/atlas.js';
import { economy } from '../../data/economy.js';
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export function GET({ params: { lang } }) {
  const A = atlas(lang), flat = (s) => s.replace(/ *\[[a-z0-9]+\]|## /g, '').replace(/\s+/g, ' ');
  const rows = entries(lang).map(({ x, dir, lang: own, title, dek, path, kind, pic, cat, state, day }) => { const t = dir === 'films' ? text(x, lang) : null; return [title, href(own, path), kind, `${dek} ${x[own]?.body ? flat(x[own].body) : `${t.paras.join(' ')} ${t.chapters.map((c) => c.label).join(' ')}`}`, pic, cat, state, day, own === 'en' ? '' : x.en.title]; });
  for (const v of videos) if (v[lang]?.body) for (const c of v[lang].claims) rows.push([c[0], href(lang, `films/${v.slug}/`), `${ui[lang].evidence}: ${ui[lang][`lv${c[1]}`]}`, c[2], '', v.cat, '', '']);
  const E = economy[lang]; // the gold price page, in the languages it is written in
  if (E) rows.push([E.gold, href(lang, 'economy/gold-price/'), ui[lang].econ, `${E.goldTitle} ${E.goldDek} ${E.calc}`, 'psusennes', ['economy'], '', '', lang === 'en' ? '' : economy.en.gold]);
  const { subject, state, none, best: top, newest, cats, states } = A;
  return new Response(JSON.stringify({ w: { subject, state, none, best: top, newest, cats, states, all: pages.evidence[lang].every }, rows }), { headers: { 'Content-Type': 'application/json' } });
}
