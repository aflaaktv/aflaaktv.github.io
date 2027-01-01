// The check every pull request passes before its articles and stories may go live.
//   node scripts/gate.mjs <folder to check> [<folder of main>]   only the files that differ from main
//   node scripts/gate.mjs <folder to check> --all                every article and story
// It never runs anything from the folder it checks: a content file is read as plain data, and one that holds code is refused.
// So it is safe to run the copy of this file that is on main against the files of a pull request.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// ---------- A content file is `export default { … };` made of strings, numbers, lists and objects, and nothing else.
export function read(src) {
  let i = 0;
  const stop = (why) => { throw new Error(`${why} (line ${src.slice(0, i).split('\n').length})`); };
  const gap = () => { for (;;) { const m = /^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.exec(src.slice(i, i + 4000)); if (!m) return; i += m[0].length; } };
  const eat = (c) => { gap(); if (src[i] !== c) stop(`expected ${c}, found ${JSON.stringify(src.slice(i, i + 20))}`); i++; };
  const esc = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' };
  const string = () => {
    const q = src[i++]; let out = '';
    for (;;) {
      if (i >= src.length) stop('a text is not closed');
      const c = src[i++];
      if (c === q) return out;
      if (q === '`' && c === '$' && src[i] === '{') stop('code inside a text');
      if (c === '\n' && q !== '`') stop('a text breaks over the line');
      if (c !== '\\') { out += c; continue; }
      const e = src[i++];
      if (e === 'u') { const m = /^(?:\{([0-9a-f]+)\}|([0-9a-f]{4}))/i.exec(src.slice(i, i + 12)); if (!m) stop('a broken \\u'); i += m[0].length; out += String.fromCodePoint(parseInt(m[1] ?? m[2], 16)); }
      else if (e === 'x') { out += String.fromCharCode(parseInt(src.slice(i, i + 2), 16)); i += 2; }
      else if (e !== '\n') out += esc[e] ?? e;
    }
  };
  const value = () => {
    gap(); const c = src[i];
    if (c === '"' || c === "'" || c === '`') return string();
    if (c === '[') { i++; const a = []; for (;;) { gap(); if (src[i] === ']') { i++; return a; } a.push(value()); gap(); if (src[i] === ',') i++; else if (src[i] !== ']') stop('a list needs , or ]'); } }
    if (c === '{') {
      i++; const o = Object.create(null);
      for (;;) {
        gap(); if (src[i] === '}') { i++; return o; }
        let k; if (src[i] === '"' || src[i] === "'") k = string(); else { const m = /^[\w$]+/.exec(src.slice(i, i + 80)); if (!m) stop('a name was expected'); k = m[0]; i += k.length; }
        if (k in o) stop(`"${k}" stands twice`);
        eat(':'); o[k] = value(); gap(); if (src[i] === ',') i++; else if (src[i] !== '}') stop('an object needs , or }');
      }
    }
    const m = /^(-?\d+(?:\.\d+)?|true|false|null)(?![\w.])/.exec(src.slice(i, i + 40)); if (!m) stop(`this is code, not text: ${JSON.stringify(src.slice(i, i + 30))}`);
    i += m[0].length; return JSON.parse(m[0]);
  };
  gap(); const m = /^export\s+default\b/.exec(src.slice(i)); if (!m) stop('the file must begin with export default'); i += m[0].length;
  const v = value(); gap(); if (src[i] === ';') i++; gap(); if (i < src.length) stop('something stands after the end');
  return v;
}

// ---------- Helpers
const KINDS = ['articles', 'news'], PAGES = ['articles', 'news', 'films'];
const list = (dir) => { try { return fs.readdirSync(dir).filter((f) => f.endsWith('.js')); } catch { return []; } };
const text = (f) => fs.readFileSync(f, 'utf8');
const plain = (t) => String(t ?? '').replace(/\[\[[^|\]]*\|([^\]]+)\]\]/g, '$1').replace(/\s?\[[a-z][a-z0-9]*\]/g, '');
const all = (a) => ['en', 'ar'].flatMap((l) => (a[l] ? [a[l].title, a[l].dek, ...(a[l].short ?? []), ...(a[l].known ?? []), ...(a[l].unknown ?? []), a[l].body] : [])).filter((t) => typeof t === 'string').join('\n');
const SMALL = new Set('the a an of in on at to for and or is was were are did do does how why what when where who which it its be by with from can you could than that this all own most first has have had after before into about your one there their he his she her they them still ever really real في من على إلى عن هل ما ماذا متى أين كيف لماذا أي كم هو هي أن إن لا ولا أم أو و هذا هذه التي الذي كل بعد قبل مع كان كانت فعلا بالضبط'.split(' '));
const fold = (w) => w.replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^(?:و?ال|لل|بال|وال)(?=.{3})/, '').replace(/(?<=.{3})(?:'s|s)$/, '');
const words = (t) => new Set(plain(t).toLowerCase().replace(/[’']/g, "'").split(/[^\p{L}\p{N}']+/u).filter((w) => w && !SMALL.has(w)).map(fold).filter((w) => w.length > 1));
const same = (a, b) => { const x = words(a), y = words(b); if (x.size < 2 || y.size < 2) return 0; let n = 0; for (const w of x) if (y.has(w)) n++; return n / (x.size + y.size - n); };
// Width and height of a WebP file, and how many bytes it spends on a pixel. A blank picture spends next to nothing.
function webp(f) {
  const b = fs.readFileSync(f); if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const t = b.toString('latin1', 12, 16); let w, h;
  if (t === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  else if (t === 'VP8L') { const n = b.readUInt32LE(21); w = (n & 0x3fff) + 1; h = ((n >> 14) & 0x3fff) + 1; }
  else if (t === 'VP8X') { w = b.readUIntLE(24, 3) + 1; h = b.readUIntLE(27, 3) + 1; } else return null;
  return { w, h, density: b.length / (w * h), bytes: b.length };
}
// A promise and a few words the site does not use in its own texts.
const NO_ADS = /\b(?:no|without|free (?:of|from)|never (?:any|show|run|has)) (?:ads?|adverts?|advertising|advertisements?)\b|\bad-free\b|(?:بلا|بدون|دون|خال[ٍي]?ة? من|لا) (?:أي )?(?:ال)?(?:إعلان|اعلان)/i;
const HELD = { '9ac506560edb9211': 6, 'c599ade979003cb5': 4 }; // words that stay out, as fingerprints, with their length
const held = (t) => { for (const w of new Set(t.toLowerCase().match(/\p{L}{4,}/gu) ?? [])) for (const [h, n] of Object.entries(HELD)) for (let i = 0; i + n <= w.length; i++) if (createHash('sha256').update(w.slice(i, i + n)).digest('hex').startsWith(h)) return w; return null; };

// ---------- One file
export function check(root, kind, file, others, photos, was) { // was: the same file as it stands on main, if it is there
  const bad = [], warn = [], p = path.join(root, 'content', kind, file); let a;
  try { a = read(text(p)); } catch (e) { return { bad: [`cannot be read as plain data: ${e.message}`], warn }; }
  const need = (ok, why) => { if (!ok) bad.push(why); return ok; };
  const name = /^(\d{4}-\d\d-\d\d)-([a-z0-9-]+)\.js$/.exec(file);
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug ?? ''), `slug "${a.slug}" must be small letters, digits and hyphens`);
  if (need(name, 'the file name must be YYYY-MM-DD-short-name.js')) { if (kind === 'articles') need(a.slug === name[2], `slug "${a.slug}" is not the name in the file`); need(a.date === name[1], `date "${a.date}" is not the date in the file`); }
  need(typeof a.topic === 'string' && a.topic, 'no topic');
  // Both languages, whole
  for (const l of ['en', 'ar']) {
    const t = a[l]; if (!need(t && typeof t === 'object', `no ${l === 'en' ? 'English' : 'Arabic'} text`)) continue;
    for (const k of ['title', 'dek', 'body']) need(typeof t[k] === 'string' && t[k].trim(), `${l}.${k} is missing`);
    if (kind === 'articles') need(Array.isArray(t.short) && t.short.length, `${l}.short is missing`); // a visit guide has no "what we know"
    for (const k of ['short', 'known', 'unknown']) if (t[k] !== undefined) need(Array.isArray(t[k]) && t[k].every((x) => typeof x === 'string' && x.trim()), `${l}.${k} has an empty line`);
    const body = String(t.body ?? ''), letters = (body.match(/\p{L}/gu) ?? []).length, arab = (body.match(/\p{Script=Arabic}/gu) ?? []).length;
    if (letters) need(l === 'ar' ? arab / letters > 0.6 : arab / letters < 0.05, `${l}.body is not in ${l === 'ar' ? 'Arabic' : 'English'}`);
    need(body.split(/\s+/).length >= (kind === 'articles' ? 200 : 80), `${l}.body is too short to answer anything`);
    need(plain(t.dek).length >= 40, `${l}.dek is under 40 letters`);
    const mark = /\[[a-z][a-z0-9]*\]/;
    for (const [k, v] of [['title', t.title], ['dek', t.dek], ...['short', 'known', 'unknown'].map((k) => [k, (t[k] ?? []).join('\n')]), ['headings', (body.match(/^## .*$/gm) ?? []).join('\n')]]) if (mark.test(v ?? '')) (k === 'title' || k === 'headings' ? bad : warn).push(`${l}.${k} holds a source mark like ${mark.exec(v)[0]}: marks belong in the body only`);
    for (const row of body.match(/^\|.*$/gm) ?? []) if (!/\|\s*$/.test(row)) { bad.push(`${l}.body has a table row that is not closed: ${row.slice(0, 50)}`); break; }
  }
  if (a.en?.body && a.ar?.body) { const n = (t) => (t.match(/^## /gm) ?? []).length; if (n(a.en.body) !== n(a.ar.body)) warn.push(`English has ${n(a.en.body)} sections and Arabic ${n(a.ar.body)}`); }
  // Sources
  const src = a.sources && typeof a.sources === 'object' ? Object.entries(a.sources) : [];
  need(src.length, 'no sources'); if (src.length === 1 && kind === 'articles') warn.push('only one source');
  for (const [id, v] of src) {
    if (!need(Array.isArray(v) && v.length >= 3, `source ${id} must be [kind, citation, link]`)) continue;
    need(/^https?:\/\/[^\s/]+\.[a-z]{2,}(?:\/\S*)?$/i.test(v[2]), `source ${id} has no working form of link: ${v[2]}`);
    need(typeof v[1] === 'string' && v[1].trim().length >= 12 && !/\|/.test(v[1]), `source ${id} is not written as a citation: ${String(v[1]).slice(0, 60)}`);
  }
  const ids = new Set(src.map(([k]) => k)), used = new Set([...all(a).matchAll(/(?<!\[)\[([a-z][a-z0-9]*)\](?!\()/g)].map((m) => m[1]));
  for (const k of used) need(ids.has(k), `the text cites [${k}], which is not in its sources`);
  for (const k of ids) if (!used.has(k)) warn.push(`source ${k} is never cited in the text`);
  for (const l of ['en', 'ar']) need(/\[[a-z][a-z0-9]*\]/.test(a[l]?.body ?? ''), `${l}.body cites nothing`);
  // Picture
  if (!a.pic && was && !was.pic) warn.push('no opening picture, as before'); // the first stories open with a drawing
  else if (need(typeof a.pic === 'string' && a.pic, 'no opening picture (pic)')) {
    for (const n of new Set([a.pic, ...(Array.isArray(a.figs) ? a.figs.map((f) => (Array.isArray(f) ? f[0] : f)) : [])])) {
      const ph = photos[n]; if (!need(ph, `picture "${n}" is not in src/data/photos.json`)) continue;
      need(ph.by && (ph.only === a.slug || (!ph.only && ph.lic && /^https:\/\//.test(ph.src ?? ''))), ph.only ? `picture "${n}" may be used only on ${ph.only}` : `picture "${n}" has no author, licence or source`);
      if (!ph.only && !/^(public domain|cc0|cc by(-sa)? \d\.\d)/i.test(ph.lic ?? '')) warn.push(`picture "${n}" has the licence "${ph.lic}": check that it is free`);
      for (const s of [1500, 800, 400]) {
        const f = path.join(root, 'public/photo', `${n}-${s}.webp`); if (!need(fs.existsSync(f), `picture file missing: public/photo/${n}-${s}.webp`)) continue;
        const d = webp(f); if (!need(d && d.w > 0, `${n}-${s}.webp is not a WebP picture`)) continue;
        need(d.density > 0.005, `${n}-${s}.webp looks blank (${d.bytes} bytes for ${d.w}×${d.h})`);
        if (s === 1500 && d.w < 1000) warn.push(`${n}-1500.webp is only ${d.w} px wide`);
      }
      if (n === a.pic) need(fs.existsSync(path.join(root, 'public/photo', `og-${n}.jpg`)), `picture for shared links missing: public/photo/og-${n}.jpg`);
    }
  }
  // Nothing the site already has
  for (const o of others) {
    if (o.slug === a.slug) bad.push(`the address "${a.slug}" is taken by ${o.where}`);
    else for (const l of ['en', 'ar']) { const s = same(a[l]?.title, o[l]); if (s >= 0.8) bad.push(`its ${l === 'en' ? 'English' : 'Arabic'} title says the same as ${o.where}: "${o[l]}"`); else if (s >= 0.55) warn.push(`its title is close to ${o.where}: "${o[l]}"`); }
  }
  // Words that stay out, and links inside the site
  const ads = NO_ADS.exec(all(a)); if (ads) bad.push(`the text says the site has no ads: "${ads[0]}"`);
  const w = held(all(a)); if (w) bad.push(`the text holds a word that stays out of our texts: "${w}"`);
  const links = new Set([...all(a).matchAll(/\[\[([a-z]+\/[a-z0-9-]+)\|/g)].map((m) => m[1]));
  for (const k of links) need(others.some((o) => o.at === k) || k === `${kind}/${a.slug}`, `a link leads to ${k}, which does not exist`);
  if (kind === 'articles' && links.size < 2) warn.push('fewer than two links to our own pages');
  return { bad, warn };
}

// ---------- The whole folder
export function pages(root) {
  const out = [];
  for (const k of ['videos', ...KINDS]) for (const f of list(path.join(root, 'content', k))) {
    const s = text(path.join(root, 'content', k, f)), at = k === 'videos' ? 'films' : k; let a;
    try { a = read(s); } catch { a = { slug: (/slug["']?\s*:\s*["']([a-z0-9-]+)/.exec(s) ?? [, f.replace(/^\d{4}-\d\d-\d\d-|\.js$/g, '')])[1] }; }
    out.push({ file: `content/${k}/${f}`, where: `${at}/${a.slug}`, at: `${at}/${a.slug}`, slug: a.slug, en: a.en?.title, ar: a.ar?.title });
  }
  return out;
}
function guarded(root, base) {
  const walk = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])); } catch { return []; } };
  const names = (r) => [...walk(path.join(r, '.github')).map((f) => path.relative(r, f)), 'package.json', 'package-lock.json', 'scripts/gate.mjs', 'scripts/check.py', 'scripts/protect.mjs', 'scripts/tr.mjs', 'scripts/check-currencies.mjs'];
  const get = (f) => { try { return fs.readFileSync(f); } catch { return null; } };
  return [...new Set([...names(root), ...names(base)])].filter((f) => { const a = get(path.join(root, f)), b = get(path.join(base, f)); return a === null || b === null ? a !== b : !a.equals(b); });
}
export function run(root, base) {
  const photos = JSON.parse(text(path.join(root, 'src/data/photos.json'))), site = pages(root), report = [];
  const old = (f) => { try { return text(path.join(base, f)); } catch { return null; } };
  for (const kind of KINDS) for (const file of list(path.join(root, 'content', kind))) {
    const f = `content/${kind}/${file}`, main = base ? old(f) : null; if (main !== null && main === text(path.join(root, f))) continue;
    let was = null; try { was = main && read(main); } catch { /* unreadable on main: judged as new */ }
    report.push({ file: f, ...check(root, kind, file, site.filter((o) => o.file !== f), photos, was) });
  }
  if (base) for (const o of pages(base)) if (!site.some((x) => x.at === o.at)) report.push({ file: o.file, bad: [`the page ${o.at} is gone or has a new address`], warn: [] });
  // Pictures that were replaced, also on pages whose text did not change
  if (base) for (const f of fs.readdirSync(path.join(root, 'public/photo')).filter((x) => x.endsWith('.webp'))) {
    const a = path.join(root, 'public/photo', f), b = path.join(base, 'public/photo', f); if (fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b))) continue;
    const d = webp(a); if (!d || d.density <= 0.005) report.push({ file: `public/photo/${f}`, bad: [d ? 'looks blank' : 'is not a WebP picture'], warn: [] });
  }
  // The checks cannot be changed by the same pull request they judge, and no package comes in unseen.
  if (base) for (const f of guarded(root, base)) report.push({ file: f, bad: ['changes the checks or the packages of the site: a person decides on this, not a check'], warn: [] });
  return report;
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const [root = '.', base] = process.argv.slice(2), report = run(root, base === '--all' ? null : base);
  const lines = report.flatMap((r) => [`${r.bad.length ? '✗' : '✓'} ${r.file}`, ...r.bad.map((b) => `    refused: ${b}`), ...r.warn.map((w) => `    look at: ${w}`)]);
  const no = report.filter((r) => r.bad.length).length, sum = `${report.length} article or story files checked, ${no} refused`;
  console.log([...lines, sum].join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '```\n' + [...lines, sum].join('\n').replace(/`/g, "'") + '\n```\n');
  if (no) process.exitCode = 1;
}
