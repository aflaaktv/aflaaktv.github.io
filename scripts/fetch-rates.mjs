// Renews src/data/rates.json, the one exchange-rate file inside the site.
// One request a day, at build time, to the open-access endpoint of ExchangeRate-API
// (no key). Its terms allow caching the rates and using them for currency conversion,
// personal or commercial, with an attribution link on the pages that use them; the
// data may not be re-distributed, so only the currencies the guides offer are kept,
// embedded in those pages for conversion, and no rate file is served on its own.
// https://www.exchangerate-api.com/docs/free and https://www.exchangerate-api.com/terms
// If the request fails, the last rates stay as they are and the build goes on; the
// pages themselves hide every conversion once the rate is more than seven days old.
import fs from 'node:fs';
import { CURRENCIES, REQUIRED } from '../src/data/currencies.js';

const FILE = 'src/data/rates.json';
const today = new Date().toISOString().slice(0, 10);
let last = null;
try { last = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* no file yet */ }
// The data changes once a day: a rate dated today is not asked for again, so a day
// with several builds still makes one request.
if (last?.updated?.slice(0, 10) === today && REQUIRED.every((c) => last.rates?.[c] > 0)) {
  console.log(`rates: already dated ${today}, not asked again`);
  process.exit(0);
}
try {
  const res = await fetch('https://open.er-api.com/v6/latest/EGP', {
    headers: { 'user-agent': 'aflaak.tv build (daily exchange rates)' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.result !== 'success' || data.base_code !== 'EGP') throw new Error(`unexpected answer: ${data.result} ${data.base_code}`);
  const rates = {};
  for (const code of CURRENCIES) {
    const rate = data.rates?.[code];
    if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) rates[code] = rate;
  }
  const missing = REQUIRED.filter((c) => !rates[c]);
  if (missing.length) throw new Error(`the source no longer covers ${missing.join(', ')}`);
  const updated = new Date(data.time_last_update_unix * 1000).toISOString();
  if (!Number.isFinite(Date.parse(updated))) throw new Error('the source gave no date');
  // Never go backwards: an older answer than the file we hold changes nothing.
  if (last?.updated && updated <= last.updated) {
    console.log(`rates: source still dated ${updated.slice(0, 10)}, keeping the file`);
    process.exit(0);
  }
  fs.writeFileSync(FILE, JSON.stringify({ base: 'EGP', updated, rates }, null, 2) + '\n');
  console.log(`rates: renewed, dated ${updated.slice(0, 10)}, ${Object.keys(rates).length} currencies`);
} catch (err) {
  // The last rates stay. Only a site with no rates at all is a reason to stop.
  if (!last?.rates || !REQUIRED.every((c) => last.rates[c] > 0)) throw err;
  console.warn(`rates: renewal failed (${err.message}); keeping the rates dated ${last.updated?.slice(0, 10)}`);
}
