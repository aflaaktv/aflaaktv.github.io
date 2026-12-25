// The words of the letter's form (home page and foot of every page) and of its page (letter/), one line for a language in letter.txt, in the order of its first line.
import table from './letter.txt?raw';
const [head, ...rows] = table.trim().split('\n').map((r) => r.split('|'));
head[0] = head[0].slice(1);
export const letter = Object.fromEntries(rows.map(([code, ...w]) => { if (w.length !== head.length || w.some((s) => !s.trim())) throw new Error(`letter.txt: ${code} has ${w.length} texts, ${head.length} are needed`); return [code, Object.fromEntries(head.map((k, i) => [k, w[i]]))]; }));
