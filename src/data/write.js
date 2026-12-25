// The words of the page "Write with us" (write/) in every language: one line for a language in write.txt, in the order of its first line.
import table from './write.txt?raw';
const [head, ...rows] = table.trim().split('\n').map((r) => r.split('|'));
head[0] = head[0].slice(1);
export const write = Object.fromEntries(rows.map(([code, ...w]) => { if (w.length !== head.length || w.some((s) => !s.trim())) throw new Error(`write.txt: ${code} has ${w.length} texts, ${head.length} are needed`); return [code, Object.fromEntries(head.map((k, i) => [k, w[i]]))]; }));
