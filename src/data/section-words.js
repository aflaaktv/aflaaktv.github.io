// The names of the sections in every language (sections.txt): { en: { latest, history, space, nature, tech, economy } }.
import fs from 'node:fs';
const [head, ...rows] = fs.readFileSync('src/data/sections.txt', 'utf8').trim().split('\n'), keys = head.slice(1).split(' : ')[0].split('|');
export const sectionWords = Object.fromEntries(rows.map((r) => { const [c, ...v] = r.split('|'); if (v.length !== keys.length || v.some((x) => !x)) throw new Error(`src/data/sections.txt: texts missing for ${c}`); return [c, Object.fromEntries(keys.map((k, i) => [k, v[i]]))]; }));
