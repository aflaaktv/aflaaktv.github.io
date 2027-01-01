// What the search reads (src/scripts/search.js), one file for each language, with the pieces written in it (search.js adds the others from the English file): title, address, kind, text, photo, subjects, state of the evidence, day, English title.
import { videos, text, best } from '../../lib/content.js';
import { langs, href } from '../../data/langs.js';
import { ui } from '../../data/ui.js';
import { pages } from '../../data/pages.js';
import { atlas, entries } from '../../data/atlas.js';
import { economy } from '../../data/economy.js';
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export function GET({ params: { lang } }) {
  const A = atlas(lang), flat = (s) => s.replace(/ *\[[a-z0-9]+\]|## /g, '').replace(/\s+/g, ' ');
  const list = entries(lang), own = list.filter((e) => e.lang === lang);
  // Not the whole text: the file is loaded on phones, and it grows with every piece. What a piece says about itself (summary, short points, headings, the start of its text) and the names it mentions further on.
  const most = /^(ar|fa|he|hi|ka|th|zh|ja|ko)/.test(lang) ? 1500 : 900;
  const digest = (dek, a) => { const body = flat(a.body), heads = [...a.body.matchAll(/^## (.+)$/gm)].map((m) => flat(m[1])).join(' · '), points = (a.short ?? a.known ?? []).map((t) => (typeof t === 'string' ? flat(t) : '')).join(' '); let t = `${dek} ${points} ${heads} `; const room = Math.max(300, most - t.length); t += body.slice(0, room).replace(/\s\S*$/, ''); const names = [...new Set(body.slice(room).match(/(?<=[\p{Ll},;] )\p{Lu}[\p{L}-]{3,}/gu) ?? [])].filter((n) => !t.includes(n)).slice(0, 40); return names.length ? `${t} · ${names.join(' ')}` : t; };
  const rows = own.map(({ x, dir, lang: own, title, dek, path, kind, pic, cat, state, day }) => { const t = dir === 'films' ? text(x, lang) : null; return [title, href(own, path), kind, `${x[own]?.body ? digest(dek, x[own]) : `${dek} ${t.paras.join(' ')} ${t.chapters.map((c) => c.label).join(' ')}`}`, pic, cat, state, day, own === 'en' ? '' : x.en.title]; });
  for (const v of videos) if (v[lang]?.body) for (const c of v[lang].claims) rows.push([c[0], href(lang, `films/${v.slug}/`), `${ui[lang].evidence}: ${ui[lang][`lv${c[1]}`]}`, c[2], '', v.cat, '', '']);
  const E = economy[lang]; // the gold price page, in the languages it is written in
  if (E) rows.push([E.gold, href(lang, 'economy/gold-price/'), ui[lang].econ, `${E.goldTitle} ${E.goldDek} ${E.calc}`, 'psusennes', ['economy'], '', '', lang === 'en' ? '' : economy.en.gold]);
  const { subject, state, none, best: top, newest, cats, states } = A;
  return new Response(JSON.stringify({ ...(own.length < list.length ? { more: 1 } : {}), w: { subject, state, none, best: top, newest, cats, states, all: pages.evidence[lang].every }, rows }), { headers: { 'Content-Type': 'application/json' } });
}
