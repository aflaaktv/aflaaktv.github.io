// The words around an article, in every language that has articles (src/data/art.txt: one line for a language, 21 texts; a missing one stops the build).
import fs from 'node:fs';
const keys = 'says|on|jump|eds|wrong|pic|team|pub|rev|corr|known|unknown|newsCred|corrTo|inShort|photo|more|newsLead|artTitle|artLead|kinds'.split('|');
const rows = (f) => fs.readFileSync(`src/data/${f}.txt`, 'utf8').trim().split('\n').filter((r) => !r.startsWith('#'));
export const arts = Object.fromEntries(rows('art').map((r) => { const [c, ...t] = r.split('|'); const o = Object.fromEntries(keys.map((k, i) => [k, t[i]])); o.kinds = o.kinds?.split(';'); if (t.length !== keys.length || o.kinds.length !== 10 || t.some((x) => !x)) throw new Error(`src/data/art.txt: texts missing for ${c}`); return [c, o]; }));
export const art = (lang) => arts[lang] ?? arts.en;
// "Read the full article in:" for the languages that have none.
export const readIn = Object.fromEntries(rows('readin').map((r) => r.split('|')));
