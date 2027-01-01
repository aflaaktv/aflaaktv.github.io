// Renews src/data/gold.json before a build. Two free sources, no key:
//  1. gold-api.com, the price of an ounce now. Its terms (section 9) always permit commercial use, web applications included.
//  2. The National Bank of Poland, its daily gold price and dollar rate, for the chart. Its data may be used again when
//     the page names nbp.pl, gives the date of the data and says what was changed (the site's rules, paragraph 2).
// If a source fails, or answers with something that can't be right, what we have stays and the build goes on.
import fs from 'node:fs';
import { believable, tradeDay, current } from '../src/lib/gold.js';
const FILE = 'src/data/gold.json', DAY = 864e5, g = JSON.parse(fs.readFileSync(FILE, 'utf8')), now = Date.now();
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const get = async (url) => { const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'aflaak.tv build (gold price page)' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`); return r.json(); };
// The history first: the newest price is then judged against the newest day we know.
try {
  const have = new Map(g.nbp.map((r) => [r[0], r])), parts = [];
  // A whole year the first time, in steps of at most 93 days as the bank asks; after that the last month.
  for (let to = now, from = g.nbp.length < 240 ? now - 372 * DAY : now - 30 * DAY; to > from; to -= 91 * DAY) parts.push([iso(Math.max(from, to - 90 * DAY)), iso(to)]);
  for (const [a, b] of parts) {
    const gold = await get(`https://api.nbp.pl/api/cenyzlota/${a}/${b}/?format=json`), usd = new Map((await get(`https://api.nbp.pl/api/exchangerates/rates/a/usd/${a}/${b}/?format=json`)).rates.map((r) => [r.effectiveDate, r.mid]));
    for (const { data, cena } of gold) { const mid = usd.get(data); if (/^\d{4}-\d\d-\d\d$/.test(data) && cena > 50 && cena < 5000 && mid > 1 && mid < 15) have.set(data, [data, cena, mid]); }
  }
  g.nbp = [...have.values()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).filter((r) => Date.parse(r[0]) > now - 372 * DAY);
  console.log(`gold: ${g.nbp.length} days from the bank, the last ${g.nbp.at(-1)[0]}`);
} catch (e) { console.warn(`gold: the bank's prices not renewed (${e.message}); the last stays ${g.nbp.at(-1)[0]}`); }
try {
  const p = await get('https://api.gold-api.com/price/XAU'), at = new Date(p.updatedAt), known = current(g);
  if (p.symbol !== 'XAU' || Number.isNaN(at.getTime()) || Math.abs(now - at) > 3 * DAY) throw new Error(`unexpected answer: ${p.symbol} ${p.updatedAt}`);
  if (!believable(p.price, known, now)) throw new Error(`${p.price} is too far from ${known.usd.toFixed(2)}, our price of ${known.at}`);
  const usd = Math.round(p.price * 100) / 100, t = at.toISOString().replace(/\.\d+/, '');
  g.spot = { usd, at: t }; g.days[tradeDay(t)] = [usd, t];
  g.days = Object.fromEntries(Object.entries(g.days).sort().slice(-12));
  console.log(`gold: ${usd} dollars an ounce, read ${t}`);
} catch (e) { console.warn(`gold: the price not renewed (${e.message}); the last stays ${g.spot.usd}, read ${g.spot.at}`); }
fs.writeFileSync(FILE, `{\n  "spot": ${JSON.stringify(g.spot)},\n  "days": ${JSON.stringify(g.days)},\n  "nbp": [\n${g.nbp.map((r) => `    ${JSON.stringify(r)}`).join(',\n')}\n  ]\n}\n`);
