// What to read next: the pieces that share the rarest words with this one (title, summary and address, in English), then its subjects. The same list in every language.
import { news, articles } from './content.js';
const idle = new Set('the a an of in on and or to for from with was were is are be been how why what when who where which did do does that this these those it its as at by about into than then they their there have has had not no but can could will would may more most one two first new old year years ago ancient after before over under between during still only also real really whole'.split(' '));
const cut = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !idle.has(w)).map((w) => w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1'));
const all = [...articles.map((x) => ({ x, dir: 'articles' })), ...news.map((x) => ({ x, dir: 'news' }))].map((e) => ({ ...e, main: new Set(cut(`${e.x.slug.replace(/-/g, ' ')} ${e.x.en.title}`)), rest: new Set(cut(e.x.en.dek ?? '')) }));
const seen = {}; for (const e of all) for (const w of new Set([...e.main, ...e.rest])) seen[w] = (seen[w] ?? 0) + 1;
const weight = (w) => Math.log(all.length / seen[w]);
export function related(x, n = 6) {
  const me = all.find((e) => e.x === x); if (!me) return [];
  const score = (e) => { let s = 0; for (const w of me.main) s += weight(w) * (e.main.has(w) ? 2 : e.rest.has(w) ? 1 : 0); for (const w of me.rest) if (!me.main.has(w)) s += weight(w) * (e.main.has(w) ? 1 : e.rest.has(w) ? 0.4 : 0); return s + e.x.cat.filter((c) => x.cat.includes(c)).length * 3 + (e.x.topic === x.topic ? 3 : 0) + (e.dir === 'articles' ? 0.3 : 0); };
  return all.filter((e) => e !== me).map((e) => [score(e), e]).sort((a, b) => b[0] - a[0] || (a[1].x.date < b[1].x.date ? 1 : -1)).slice(0, n).map(([, e]) => e);
}
