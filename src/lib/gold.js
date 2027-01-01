// The gold price: one place for its arithmetic and its words, used at build time and in the reader's browser.
// gold.json (renewed by scripts/fetch-gold.mjs) holds `spot` (US dollars for a troy ounce, and when it was read),
// `days` (the last price read on each trading day) and `nbp` (the daily price of the National Bank of Poland:
// day, zloty for a gram of fine gold, zloty for a dollar).
import { localeOf } from './currency.js';
export const OZ = 31.1034768; // grams in a troy ounce
export const KARATS = [[24, '999'], [22, '916'], [21, '875'], [18, '750'], [14, '585'], [10, '417']]; // karat, and the number stamped on a piece
export const gram = (usdOz, karat = 24) => (usdOz / OZ) * (karat / 24);
// The pure part of a day on the calendar: Saturday and Sunday belong to Friday, when the market closed.
export const tradeDay = (at) => { const d = new Date(at), w = d.getUTCDay(); d.setUTCDate(d.getUTCDate() - (w === 6 ? 1 : w === 0 ? 2 : 0)); return d.toISOString().slice(0, 10); };
const DAY = 864e5;
// The price a page is built with: the last one read, or the bank's daily price when that one is at least two days newer.
export function current(g) {
  const [d, pln, usd] = g.nbp.at(-1);
  return Date.parse(d) - Date.parse(g.spot.at) >= 2 * DAY ? { usd: (pln / usd) * OZ, at: `${d}T12:00:00Z`, bank: true } : { ...g.spot };
}
// The last price of an earlier trading day, no more than a week back.
export function before(days, at) {
  const day = tradeDay(at), last = Object.keys(days).filter((d) => d < day && Date.parse(day) - Date.parse(d) <= 7 * DAY).sort().pop();
  return last ? { day: last, usd: days[last][0] } : null;
}
// A fresh answer is believed only when it is near the price we already have: nearer, the younger that price is.
export function believable(usd, known, now = Date.now()) {
  if (typeof usd !== 'number' || !(usd > 0)) return false;
  const age = (now - Date.parse(known.at)) / DAY;
  return Math.abs(usd / known.usd - 1) <= (age < 4 ? 0.12 : age < 30 ? 0.3 : 0.6);
}
// Every currency against the dollar, from the site's own rate file (its base is the Egyptian pound).
export const rateOf = (rates, code) => (code === 'USD' ? 1 : rates?.[code] > 0 && rates.USD > 0 ? rates[code] / rates.USD : null);
const places = (v, cents) => (v >= 1000 && !cents ? 0 : 2);
export const plain = (lang, v, cents = false) => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: places(v, cents), maximumFractionDigits: places(v, cents) }).format(v);
export const money = (lang, v, code, cents = false) => new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency: code, currencyDisplay: lang === 'ar' ? 'name' : 'symbol', minimumFractionDigits: places(v, cents), maximumFractionDigits: places(v, cents) }).format(v);
export const percent = (lang, v) => new Intl.NumberFormat(localeOf(lang), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
export const day = (lang, d, short = false) => new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }), timeZone: 'UTC' }).format(new Date(d));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);
// "0.8% above the price of 31 December", with the arrow's direction.
export function change(lang, w, usd, prev) {
  if (!prev) return null;
  const p = usd / prev.usd - 1, way = Math.abs(p) < 0.0005 ? 'same' : p > 0 ? 'up' : 'down';
  return { way, text: fill(w[way], { p: percent(lang, Math.abs(p)), d: day(lang, prev.day) }) };
}
export const series = (nbp) => nbp.map(([d, pln, usd]) => [d, Math.round((pln / usd) * 100) / 100]);
// The chart: one line of dollars for a gram of fine gold. The line is an SVG that stretches with its box; every word
// stands in HTML over it, so the letters keep their size on a phone. Time runs from left to right in every language.
export function chart(rows, lang, w) {
  const v = rows.map((r) => r[1]), lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
  const step = [1, 2, 5, 10, 20, 25, 50, 100].find((s) => span / s <= 4) ?? 200, a = Math.floor((lo - span * 0.04) / step) * step, b = Math.ceil((hi + span * 0.04) / step) * step;
  const t0 = Date.parse(rows[0][0]), t1 = Date.parse(rows.at(-1)[0]), X = (d) => ((Date.parse(d) - t0) / (t1 - t0 || 1)) * 100, Y = (n) => (1 - (n - a) / (b - a)) * 100;
  const pts = rows.map(([d, n]) => [X(d), Y(n)].map((z) => Number(z.toFixed(2)))), line = `M${pts.map((p) => p.join(' ')).join('L')}`, ticks = [];
  for (let n = a; n <= b + 1e-9; n += step) ticks.push(n);
  // The first trading day of each month, thinned so that the names never touch.
  const months = rows.filter(([d], i) => i && d.slice(0, 7) !== rows[i - 1][0].slice(0, 7)).map(([d]) => d), every = Math.ceil(months.length / 5) || 1;
  const marks = months.length > 1 ? months.filter((d, i) => i % every === 0 && X(d) < 94) : [rows[Math.floor(rows.length / 3)][0], rows[Math.floor((2 * rows.length) / 3)][0]];
  const name = (d) => (months.length > 1 ? new Intl.DateTimeFormat(localeOf(lang), { month: 'short', timeZone: 'UTC' }).format(new Date(d)) : day(lang, d, true));
  const top = rows[v.indexOf(hi)], low = rows[v.indexOf(lo)], end = rows.at(-1), $ = (n) => money(lang, n, 'USD');
  return `<div class="plot" dir="ltr" tabindex="0" role="img" aria-label="${fill(w.chartSay, { a: day(lang, rows[0][0]), b: day(lang, end[0]), x: $(rows[0][1]), y: $(end[1]) })}">${ticks.map((n) => `<i class="gl" style="top:${Y(n).toFixed(2)}%"><b>${plain(lang, n).replace(/[.,]00$/, '')}</b></i>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="wash" fill="#06525b" fill-opacity=".07" d="${line}L100 100L0 100Z"/><path class="ln" fill="none" stroke="#06525b" d="${line}"/></svg><i class="dot" style="left:100%;top:${pts.at(-1)[1]}%"></i><i class="cross" hidden></i><i class="dot at" hidden></i><span class="tip" hidden></span></div><div class="xs" dir="ltr" aria-hidden="true">${marks.map((d) => `<span style="left:${X(d).toFixed(2)}%">${name(d)}</span>`).join('')}</div><p class="ends"><span>${w.top} <b>${$(hi)}</b> <small>${day(lang, top[0])}</small></span><span>${w.low} <b>${$(lo)}</b> <small>${day(lang, low[0])}</small></span><span>${w.end} <b>${$(end[1])}</b> <small>${day(lang, end[0])}</small></span></p>`;
}
