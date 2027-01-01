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
  // The free service allows 250 questions an hour from one machine: 10 cities, 3 pages, 2 sites, 4 rounds.
  const cities = ['New York', 'Los Angeles', 'Sao Paulo', 'London', 'Frankfurt', 'Istanbul', 'Mumbai', 'Singapore', 'Tokyo', 'Sydney'], hosts = { live: 'aflaak.tv', trial: new URL(arg).host };
  const pages = { home: '/', article: '/de/articles/dark-matter/', list: '/encyclopedia/' }, all = [], from = {};
  const api = async (path, body) => { const r = await fetch('https://api.globalping.io/v1/measurements' + path, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 300)}`); return r.json(); };
  let probes;
  for (let round = 1; round <= 4; round++) for (const [page, path] of Object.entries(pages)) for (const name of round % 2 ? ['live', 'trial'] : ['trial', 'live']) {
    let m; try { // always the very same machines
      const { id } = await api('', { type: 'http', target: hosts[name], locations: probes ?? cities.map((magic) => ({ magic, limit: 1 })), measurementOptions: { protocol: 'HTTPS', request: { method: 'GET', path, headers: { 'accept-encoding': 'gzip' } } } });
      probes ??= id; for (let i = 0; i < 40; i++) { await new Promise((ok) => setTimeout(ok, 1000)); m = await api('/' + id); if (m.status !== 'in-progress') break; }
    } catch (e) { console.log('stopped', e.message); continue; }
    for (const { probe, result: { timings: t, statusCode, headers } } of m.results) { if (t?.total == null || statusCode !== 200) { console.log(name, page, probe.city, statusCode); continue; } all.push({ round, page, name, city: probe.city, total: t.total, ready: (t.dns ?? 0) + (t.tcp ?? 0) + (t.tls ?? 0), first: t.firstByte, load: t.download }); from[`${probe.city} ${name}`] = String(headers?.['cf-ray'] ?? headers?.['x-served-by'] ?? '').split('-').pop(); }
  }
  const mid = (f, k = 'total') => { const l = all.filter(f).map((x) => x[k]); return l.length ? Math.round(at(l, 0.5)) : '-'; }, pair = (f, k) => `${mid((x) => x.name === 'live' && f(x), k)}/${mid((x) => x.name === 'trial' && f(x), k)}`;
  say(['ms, middle values, live/trial', ...Object.keys(pages).map((p) => `${p}: first round ${pair((x) => x.page === p && x.round === 1)}, later ${pair((x) => x.page === p && x.round > 1)} (connect ${pair((x) => x.page === p && x.round > 1, 'ready')}, server ${pair((x) => x.page === p && x.round > 1, 'first')}, load ${pair((x) => x.page === p && x.round > 1, 'load')})`), `everything: first round ${pair((x) => x.round === 1)}, later ${pair((x) => x.round > 1)}, server ${pair(() => true, 'first')}`].join('\n'));
  say([...new Set(all.map((x) => x.city))].map((c) => `${c}: ${pair((x) => x.city === c)} (server ${pair((x) => x.city === c, 'first')}; from ${from[c + ' live']}/${from[c + ' trial']})`).join('\n'));
}
