// The words of the page "Support AFLAAK" (support/): one line for a language in support.txt, in the order of its first line.
import table from './support.txt?raw';
const [head, ...rows] = table.trim().split('\n').map((r) => r.split('|'));
head[0] = head[0].slice(1);
export const support = Object.fromEntries(rows.map(([code, ...w]) => { if (w.length !== head.length || w.some((s) => !s.trim())) throw new Error(`support.txt: ${code} has ${w.length} texts, ${head.length} are needed`); return [code, Object.fromEntries(head.map((k, i) => [k, w[i]]))]; }));
