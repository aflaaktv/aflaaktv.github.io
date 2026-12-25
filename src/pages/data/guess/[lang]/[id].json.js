// The answer to one object of "Guess the Artifact". The page asks for it only when the visitor has made a guess.
import fs from 'node:fs';
import { pieces } from '../../../../../content/guess/pieces.js';
import { langs } from '../../../../data/langs.js';
import { ui, year, locale } from '../../../../data/ui.js';
export const getStaticPaths = () => langs.flatMap(({ code: lang }) => pieces.map((p) => ({ params: { lang, id: p.id }, props: { lang, p } })));
// content/guess/tr/<language>.txt: one object a line, the museum's number, the title and the text. An object without a line there shows in English.
const tr = Object.fromEntries(langs.map(({ code }) => { const f = `content/guess/tr/${code}.txt`; return [code, new Map(fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => { const [n, ...x] = l.split(' | '); if (x.length !== 2) throw new Error(`${f}: ${l}`); return [+n, x]; }) : [])]; }));
const span = (lang, [a, b]) => { if (a === b) return year(lang, a); if (a < 0 !== b < 0) return `${year(lang, a)} – ${year(lang, b)}`; const n = (v) => new Intl.NumberFormat(lang === 'fa' ? 'fa' : 'en', { useGrouping: false }).format(Math.abs(v)); return ui[lang][a < 0 ? 'bc' : 'ad'].replace('{n}', `${n(a)}–${n(b)}`); };
export function GET({ props: { lang, p } }) {
  const mine = tr[lang].get(p.met), own = lang === 'ar' ? 'ar' : mine ? lang : 'en', [t, x] = mine ?? p[own], land = new Intl.DisplayNames([locale(lang)], { type: 'region' }).of(p.c);
  return new Response(JSON.stringify({ at: p.at, r: p.r, y: p.y, when: (p.ca ? '≈ ' : '') + span(lang, p.y), where: lang === 'ar' ? p.site[1] : lang === 'en' ? p.site[0] : land, t, x, own, met: p.met, by: p.by }), { headers: { 'Content-Type': 'application/json' } });
}
