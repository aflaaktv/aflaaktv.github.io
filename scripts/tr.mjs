// Compares every translation in content/tr with the English it was made from.
//   node scripts/tr.mjs            what is wrong, what is out of date, what has no translation yet
//   node scripts/tr.mjs --stamp    puts the mark of today's English on the translations that have none (only after reading them against it)
//   node scripts/tr.mjs --stamp de/king-tut ...   puts it on these again, after a change in the English was carried over
import fs from 'node:fs';
import { mark, parse, files } from '../src/lib/tr.js';
const load = async (d) => (fs.existsSync(`content/${d}`) ? Promise.all(fs.readdirSync(`content/${d}`).filter((f) => f.endsWith('.js')).map(async (f) => (await import(`${process.cwd()}/content/${d}/${f}`)).default)) : []);
const items = [...(await load('videos')), ...(await load('news')), ...(await load('articles'))].filter((v) => !v.held), by = Object.fromEntries(items.map((x) => [x.slug, x]));
const args = process.argv.slice(2), stamp = args[0] === '--stamp', named = args.slice(1), bad = [], old = [], have = {};
const cites = (s) => [...s.matchAll(/\[([a-z0-9]+)\]/g)].map((m) => m[1]).sort().join(' ');
const nums = (s) => [...s.replace(/\[[a-z0-9]+\]/g, '').replace(/(\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').replace(/[०-९۰-۹]/g, (c) => (c.charCodeAt(0) & 15) % 16).matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => m[0].replace(',', '.')).sort().join(' ');
for (const { lang, slug, txt } of files()) {
  const x = by[slug], id = `${lang}/${slug}`, f = `content/tr/${id}.txt`; if (!x) { bad.push([id, 'no such text']); continue; }
  const t = parse(txt), e = x.en, say = (w) => t.from && t.from !== mark(x) ? null : bad.push([id, w]);
  (have[lang] ??= new Set()).add(slug);
  if (!t.title || !t.dek) say('title or dek'); for (const k of ['claims', 'short', 'known', 'unknown']) if ((e[k]?.length ?? 0) !== t[k].length) say(`${k}: ${t[k].length} for ${e[k]?.length ?? 0}`);
  if ((x.fixes?.length ?? 0) !== t.fixes.length) say(`corrections: ${t.fixes.length} for ${x.fixes?.length ?? 0}`);
  t.claims.forEach((c, i) => c.length !== 2 && say(`claim ${i + 1}`));
  const A = e.body.trim().split(/\n\s*\n/), B = t.body.split(/\n\s*\n/); if (A.length !== B.length) say(`paragraphs: ${B.length} for ${A.length}`);
  else A.forEach((p, i) => { if (p.startsWith('## ') !== B[i].startsWith('## ')) say(`heading ${i}`); if (cites(p) !== cites(B[i])) say(`sources in part ${i}: ${cites(B[i])} for ${cites(p)}`); if (args[0] === '--numbers' && nums(p) !== nums(B[i])) console.log(`${id} ${i}: ${nums(p)}  |  ${nums(B[i])}`); });
  if (args[0] === '--numbers') [...(e.claims ?? []).map((c, i) => [c[0] + ' ' + c[2], (t.claims[i] ?? []).join(' ')]), [e.title + e.dek, t.title + t.dek], ...['short', 'known', 'unknown'].flatMap((k) => (e[k] ?? []).map((s, i) => [s, t[k][i] ?? '']))].forEach(([a, b], i) => nums(a) !== nums(b) && console.log(`${id} line ${i}: ${nums(a)}  |  ${nums(b)}`));
  const m = mark(x);
  if (stamp && (named.length ? named.includes(id) : !t.from)) fs.writeFileSync(f, `# ${m}\n${txt.replace(/^# .*\n/, '')}`); else if (t.from !== m) old.push(id);
}
for (const [l, s] of Object.entries(have)) { const not = items.filter((x) => !s.has(x.slug)).map((x) => x.slug); console.log(`${l}: ${s.size} of ${items.length}${not.length ? `, waiting: ${not.join(' ')}` : ''}`); }
console.log('changed in English since the translation, or without a mark:', old.length ? old.join(' ') : 'none'); console.log('wrong:', bad.length ? bad.map((b) => b.join(' ')).join('\n') : 'none');
if (bad.length) process.exitCode = 1;
