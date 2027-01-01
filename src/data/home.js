// The words of the new home page that the rest of the site has no word for, one line for a language in home.txt.
// A language without a line falls back to English, so a new language never breaks the page.
import fs from 'node:fs';
const keys = ['featured', 'collections', 'picks', 'follow', 'highlights'];
const rows = fs.readFileSync('src/data/home.txt', 'utf8').trim().split('\n').filter((r) => !r.startsWith('#'));
const words = Object.fromEntries(rows.map((r) => { const [code, ...v] = r.split('|'); return [code, Object.fromEntries(keys.map((k, i) => [k, v[i] ?? '']))]; }));
const en = words.en;
export const home = (lang) => ({ ...en, ...Object.fromEntries(Object.entries(words[lang] ?? {}).filter(([, v]) => v)) });
