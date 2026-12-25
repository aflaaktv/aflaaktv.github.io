// The articles and stories in the other languages: content/tr/<language>/<slug>.txt. English and Arabic stand in the content file itself.
// A file holds the text only. Levels of evidence, seconds in the film, sources and photos come from the content file, so they can't differ between languages.
//   T title / D dek / C claim | why (one line for each claim, in order) / S line of "In short" / K known / U not known / F correction (in order) / ===  / body
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const DIR = 'content/tr';
// The mark of the English text that a translation was made from. scripts/tr.mjs compares it with the English of today.
export const mark = (x) => createHash('sha1').update(JSON.stringify([x.en.title, x.en.dek, x.en.body, x.en.claims?.map((c) => [c[0], c[2]]), x.en.short, x.en.known, x.en.unknown, x.fixes?.map((f) => f.en)])).digest('hex').slice(0, 10);
const quotes = (s) => s.replace(/(?<=[\p{L}\p{N}])'|'(?=\p{L})/gu, '’').replace(/(^|[\s([])"([^"\n]*)"/gm, '$1“$2”');
// French keeps a space that never breaks before : ; ? ! and inside « ».
export const french = (s) => s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
export function parse(txt) {
  txt = quotes(txt);
  const [head, ...rest] = txt.split(/^===[ \t]*$/m), o = { body: rest.join('===').trim(), claims: [], short: [], known: [], unknown: [], fixes: [] };
  for (const l of head.split('\n')) {
    const k = l[0], s = l.slice(2).trim(); if (!s) continue;
    if (k === '#') o.from = s; else if (k === 'T') o.title = s; else if (k === 'D') o.dek = s; else if (k === 'C') o.claims.push(s.split(' | ')); else if (k === 'S') o.short.push(s); else if (k === 'K') o.known.push(s); else if (k === 'U') o.unknown.push(s); else if (k === 'F') o.fixes.push(s);
    else throw new Error(`Unknown line in a translation: ${l}`);
  }
  return o;
}
export const files = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((l) => !l.startsWith('.')).flatMap((l) => fs.readdirSync(`${DIR}/${l}`).filter((f) => f.endsWith('.txt')).map((f) => ({ lang: l, slug: f.slice(0, -4), txt: fs.readFileSync(`${DIR}/${l}/${f}`, 'utf8') }))) : []);
// Gives each video, story and article its other languages, in the same shape as its English.
export function attach(items) {
  const by = Object.fromEntries(items.map((x) => [x.slug, x]));
  for (const { lang, slug, txt } of files()) {
    // A video's own number is called `id`, like Indonesian. Before the first Indonesian article, give one of the two another name.
    if (lang === 'id') throw new Error('content/tr/id: the language code is also the name of the video number, see src/lib/tr.js');
    const x = by[slug]; if (!x) continue; const t = parse(lang === 'fr' ? french(txt) : txt);
    // The English got more or fewer claims since: the page shows its summary until the translation follows.
    if ((x.en.claims?.length ?? 0) !== t.claims.length) continue;
    t.body = t.body.replace(/\s?\[([a-z0-9]+)\]/g, (m, k) => (x.sources[k] ? m : ''));
    x[lang] = { title: t.title, dek: t.dek, body: t.body, ...(x.en.claims ? { claims: x.en.claims.map(([, n, , at, src], i) => [t.claims[i][0], n, t.claims[i][1], at, src]) } : {}), short: t.short, known: t.known, unknown: t.unknown };
    x.fixes?.forEach((f, i) => { if (t.fixes[i]) f[lang] = t.fixes[i]; });
  }
}
