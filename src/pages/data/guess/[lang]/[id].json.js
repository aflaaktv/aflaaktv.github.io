// The answer to one object of "Guess the Artifact". The page asks for it only when the visitor has made a guess.
import { pieces } from '../../../../../content/guess/pieces.js';
import { langs } from '../../../../data/langs.js';
import { ui, year, locale } from '../../../../data/ui.js';
export const getStaticPaths = () => langs.flatMap(({ code: lang }) => pieces.map((p) => ({ params: { lang, id: p.id }, props: { lang, p } })));
const span = (lang, [a, b]) => { if (a === b) return year(lang, a); if (a < 0 !== b < 0) return `${year(lang, a)} – ${year(lang, b)}`; const n = (v) => new Intl.NumberFormat(lang === 'fa' ? 'fa' : 'en', { useGrouping: false }).format(Math.abs(v)); return ui[lang][a < 0 ? 'bc' : 'ad'].replace('{n}', `${n(a)}–${n(b)}`); };
export function GET({ props: { lang, p } }) {
  const own = lang === 'ar' ? 'ar' : 'en', [t, x] = p[own], land = new Intl.DisplayNames([locale(lang)], { type: 'region' }).of(p.c);
  return new Response(JSON.stringify({ at: p.at, r: p.r, y: p.y, when: (p.ca ? '≈ ' : '') + span(lang, p.y), where: lang === own ? p.site[own === 'ar' ? 1 : 0] : land, t, x, own, met: p.met, by: p.by }), { headers: { 'Content-Type': 'application/json' } });
}
