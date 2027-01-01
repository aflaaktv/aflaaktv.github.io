// Asks the trial for every page of the built site and compares it letter by letter with the file GitHub serves today.
// Use: node cloudflare/compare.mjs dist http://127.0.0.1:8787
import fs from 'node:fs';
import path from 'node:path';
const [from = 'dist', base = 'http://127.0.0.1:8787'] = process.argv.slice(2);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const all = walk(from).map((f) => path.relative(from, f).split(path.sep).join('/')), pages = all.filter((f) => f.endsWith('index.html'));
const others = all.filter((f) => !f.endsWith('.html')).filter((f, i) => i % 10 === 0 || /^(rss|sitemap|robots|new\.json|find)/.test(f));
let same = 0, bad = []; const times = [];
const one = async (f, url) => {
  const t = performance.now(), r = await fetch(base + url, { redirect: 'manual' }), got = Buffer.from(await r.arrayBuffer()); times.push(performance.now() - t);
  if (r.status === 200 && got.equals(fs.readFileSync(`${from}/${f}`))) same++; else bad.push(`${url} ${r.status}`);
};
const work = [...pages.map((f) => [f, '/' + f.slice(0, -'index.html'.length)]), ...others.map((f) => [f, '/' + f])];
await Promise.all(Array.from({ length: 4 }, async () => { for (let w; (w = work.pop()); ) await one(...w); }));
times.sort((a, b) => a - b);
console.log(`${pages.length} pages + ${others.length} other files: ${same} the same, ${bad.length} not`, bad.slice(0, 10), `middle ${times[times.length >> 1].toFixed(1)} ms, 99% under ${times[Math.floor(times.length * 0.99)].toFixed(1)} ms`);
process.exitCode = bad.length ? 1 : 0;
