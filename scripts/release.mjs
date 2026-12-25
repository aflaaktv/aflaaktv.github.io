// Puts a page that was prepared earlier into the site. The page waits in a draft release of this repository (a folder "bundle"
// packed as page.tgz); .github/workflows/release-page.yml unpacks it when its film is public, runs this, and publishes.
//   node scripts/release.mjs <folder>     manifest.json says what goes where; files/ is copied as it is
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2], m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const inside = (p) => { const f = path.normalize(p); if (path.isAbsolute(f) || !/^(content|public|src)\//.test(f)) throw new Error(`Not a place for a page: ${p}`); return f; };
if (fs.existsSync(inside(m.page))) { console.log('already in the site'); process.exit(0); }
const spaced = (v) => (Array.isArray(v) ? `[${v.map(spaced).join(', ')}]` : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${spaced(x)}`).join(', ')}}` : JSON.stringify(v));
// New entries in the data files. A key that is already there is replaced; a list gets what it does not hold yet.
for (const [file, add] of Object.entries(m.merge ?? {})) {
  const f = inside(file), old = fs.readFileSync(f, 'utf8'), d = JSON.parse(old);
  for (const [k, v] of Object.entries(add)) d[k] = Array.isArray(d[k]) ? [...new Set([...d[k], ...v])].sort() : v;
  fs.writeFileSync(f, /^\{\n/.test(old) ? JSON.stringify(d, null, 1) : spaced(d));
}
// Lines that go right after a fixed place in a program file.
for (const { file, after, text } of m.insert ?? []) {
  const f = inside(file), s = fs.readFileSync(f, 'utf8'), parts = s.split(after);
  if (parts.length !== 2) throw new Error(`${file}: the place "${after.trim()}" was found ${parts.length - 1} times`);
  fs.writeFileSync(f, parts.join(after + text));
}
const copy = (from, to) => { for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) copy(a, b); else if (e.isFile()) { fs.mkdirSync(path.dirname(inside(b)), { recursive: true }); fs.copyFileSync(a, inside(b)); } } };
copy(path.join(dir, 'files'), '');
console.log('added', m.page);
