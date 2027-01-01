// Measures the trial against the live site. Use:
//   node speed.mjs cpu tail.json          processor time per page, from the worker's own record
//   node speed.mjs world https://trial    the same pages from cities around the world (Globalping, free, no account)
import fs from 'node:fs';
const [what, arg] = process.argv.slice(2), say = (t) => console.log(`::notice title=${what}::${t.replace(/%/g, '%25').replace(/\n/g, '%0A')}`);
const at = (l, q) => l.sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * q))];
if (what === 'cpu') {
  const list = [...fs.readFileSync(arg, 'utf8').matchAll(/"cpuTime":\s*([\d.]+)/g)].map((m) => +m[1]), ends = [...fs.readFileSync(arg, 'utf8').matchAll(/"outcome":\s*"(\w+)"/g)].map((m) => m[1]);
  say(list.length ? `${list.length} pages: middle ${at(list, 0.5)} ms, 95% ${at(list, 0.95)} ms, 99% ${at(list, 0.99)} ms, highest ${at(list, 1)} ms. Limit 10 ms. Outcomes: ${[...new Set(ends)].map((e) => `${e} ${ends.filter((x) => x === e).length}`).join(', ')}` : 'no record came');
}
if (what === 'world') {
  const cities = ['New York', 'Los Angeles', 'Sao Paulo', 'London', 'Frankfurt', 'Istanbul', 'Dubai', 'Mumbai', 'Singapore', 'Tokyo', 'Sydney', 'Johannesburg'], hosts = { live: 'aflaak.tv', trial: new URL(arg).host };
  const pages = ['/', '/articles/dark-matter/', '/de/articles/dark-matter/', '/encyclopedia/'], sum = {};
  const api = async (path, body) => { const r = await fetch('https://api.globalping.io/v1/measurements' + path, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 300)}`); return r.json(); };
  for (const path of pages) {
    let probes; // the second site is asked from the very same machines as the first
    for (const [name, host] of Object.entries(hosts)) {
      const { id } = await api('', { type: 'http', target: host, locations: probes ?? cities.map((magic) => ({ magic, limit: 1 })), measurementOptions: { protocol: 'HTTPS', request: { method: 'GET', path, headers: { 'accept-encoding': 'gzip' } } } });
      probes ??= id; let m; for (let i = 0; i < 40; i++) { await new Promise((ok) => setTimeout(ok, 1500)); m = await api('/' + id); if (m.status !== 'in-progress') break; }
      for (const { probe, result } of m.results) { const t = result.timings; if (t?.total == null) continue; const c = (sum[probe.city] ??= { live: [], trial: [], first: { live: [], trial: [] } }); c[name].push(t.total); c.first[name].push(t.firstByte); if (result.statusCode !== 200) console.log(name, path, probe.city, result.statusCode); }
    }
  }
  const mean = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : '-');
  const rows = Object.entries(sum).map(([c, v]) => `${c}: live ${mean(v.live)} (server ${mean(v.first.live)}), trial ${mean(v.trial)} (server ${mean(v.first.trial)})`);
  const all = (n) => Object.values(sum).flatMap((v) => v[n]); say(`ms to the whole page, mean of ${pages.length} pages\n${rows.join('\n')}\nmiddle of all: live ${at(all('live'), 0.5)}, trial ${at(all('trial'), 0.5)}`);
}
