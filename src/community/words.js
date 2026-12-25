// The community's words in the other languages of the site: one file for a language in words/, its fields in the order of words/order.txt.
// Only the making of the pages reads this. In the reader's browser strings.js fetches the one language that is needed (src/pages/community/words).
import { words, blend, say } from './strings.js';
import { langs } from '../data/langs.js';
const files = import.meta.glob('./words/*.txt', { query: '?raw', import: 'default', eager: true }), read = (n) => (files[`./words/${n}.txt`] ?? '').trim().split('\n');
const order = read('order').map((l) => l.split(' '));
const set = (o, path, v) => { const k = path.split('.'), last = k.pop(); let at = o; for (const x of k) at = at[x] ??= {}; at[last] = v; };
export const own = {};
for (const { code } of langs) {
  if (words[code]) continue; const rows = read(code), o = {}, bad = (m) => { throw new Error(`src/community/words/${code}.txt: ${m}`); };
  if (rows.length !== order.length) bad(`${rows.length} lines, ${order.length} are needed`);
  rows.forEach((r, i) => { const v = r.split('|').map((s) => s.trim()); if (v.length !== order[i].length) bad(`line ${i + 1} has ${v.length} texts, ${order[i].length} are needed`); v.forEach((s, j) => { const k = order[i][j]; if (!s && k !== 'adultEnd') bad(`${k} is empty`); set(o, k, s); }); });
  o.count = Object.fromEntries(o.count.split(';').map((x) => x.split('=').map((y) => y.trim())));
  // The sentence with the box to tick is sewn together from pieces around three links; how pieces meet differs by script.
  const tight = /^(zh|ja|th)/.test(code), hugs = tight || code === 'ko', s = (t) => (!t || hugs || /^[,،，、.;]/.test(t) ? t : ' ' + t), e = tight ? '' : ' ', stop = /^(zh|ja)/.test(code) ? '。' : code === 'th' ? '' : code === 'hi' ? '।' : '.';
  Object.assign(o, { adult: o.adult + e, and: s(o.and) + e, andRead: s(o.andRead) + e, adultEnd: s(o.adultEnd) + stop });
  own[code] = o; words[code] = blend(words.en, o);
}
export const clubs = Object.keys(words);
export { say };
