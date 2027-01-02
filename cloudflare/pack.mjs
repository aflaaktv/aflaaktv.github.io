// Turns the built site (dist) into the form Cloudflare serves: every page's 44 languages go into one file, already compressed.
// A page then costs one file instead of 44. Use: node cloudflare/pack.mjs dist out
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const [from = 'dist', to = 'cloudflare/out'] = process.argv.slice(2);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const langs = fs.readdirSync(from).map((f) => f.match(/^rss-(.+)\.xml$/)?.[1]).filter((c) => c && c !== 'en' && fs.existsSync(`${from}/${c}/index.html`)).sort();
fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true });
if (JSON.stringify(langs) !== fs.readFileSync(new URL('./langs.json', import.meta.url), 'utf8').trim()) throw new Error(`the site's languages changed: put ${JSON.stringify(langs)} into cloudflare/langs.json and the short addresses into wrangler.jsonc`);
const packs = new Map();
let files = 0, pages = 0, bytes = 0;
for (const f of walk(from)) {
  const at = path.relative(from, f).split(path.sep).join('/');
  const first = at.split('/')[0], lang = langs.includes(first) ? first : '', rest = lang ? at.slice(lang.length + 1) : at;
  // The home pages, and every file that is not a page, stay as they are.
  if (!at.endsWith('/index.html') || rest === 'index.html') { fs.mkdirSync(path.dirname(`${to}/${at}`), { recursive: true }); fs.copyFileSync(f, `${to}/${at}`); files++; continue; }
  const key = rest.slice(0, -'/index.html'.length);
  if (!packs.has(key)) packs.set(key, []);
  packs.get(key).push([lang, f]);
}
// One file: 4 bytes with the length of the list, the list { language: [start, length, fingerprint] }, then the pages.
for (const [key, list] of packs) {
  const head = {}, body = []; let at = 0;
  for (const [lang, f] of list.sort()) {
    const html = fs.readFileSync(f), gz = gzipSync(html, { level: 9 });
    head[lang] = [at, gz.length, createHash('sha256').update(html).digest('hex').slice(0, 16)]; at += gz.length; body.push(gz); pages++;
  }
  const h = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4); n.writeUInt32LE(h.length);
  const all = Buffer.concat([n, h, ...body]); if (all.length > 24e6) throw new Error(`${key}: larger than one file may be`);
  fs.mkdirSync(path.dirname(`${to}/_p/${key}`), { recursive: true }); fs.writeFileSync(`${to}/_p/${key}.pack`, all); bytes += all.length;
}
fs.copyFileSync(new URL('./_headers', import.meta.url), `${to}/_headers`);
if (packs.size + files > 19000) throw new Error('Cloudflare takes 20,000 files at most');
console.log(`${pages} pages in ${packs.size} packs (${(bytes / 1e6).toFixed(1)} MB) + ${files} other files = ${packs.size + files} files of 20,000`); if (packs.size + files > 17000) console.log('WARNING: fewer than 3,000 files left');
