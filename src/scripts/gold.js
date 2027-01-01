// The gold page in the reader's browser: a newer price, the reader's currency, the calculator and the chart.
// The page already holds the last price read, so whatever fails here leaves a true price with its date.
import { current, before, believable, change, chart, gram, money, plain, rateOf } from '../lib/gold.js';
import { fresh, localeOf } from '../lib/currency.js';
const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const G = JSON.parse($('#gold-data').textContent), { lang, w } = G, raw = $('#rates')?.textContent, R = raw ? JSON.parse(raw) : null, rates = R && fresh(R) ? R.rates : null;
const KEY = 'aflaak-currency', pick = $('[data-currency]');
const names = new Intl.DisplayNames([localeOf(lang)], { type: 'currency' });
let now = G.now, prev = G.prev, code = 'USD';
// The first currency is the one of the device's time zone; it is worked out here and sent nowhere.
const ZONES = { KWD: 'Asia/Kuwait', SAR: 'Asia/Riyadh', AED: 'Asia/Dubai', QAR: 'Asia/Qatar', BHD: 'Asia/Bahrain', OMR: 'Asia/Muscat', JOD: 'Asia/Amman', EGP: 'Africa/Cairo', MAD: 'Africa/Casablanca', TND: 'Africa/Tunis', DZD: 'Africa/Algiers', TRY: 'Europe/Istanbul Asia/Istanbul', GBP: 'Europe/London', INR: 'Asia/Kolkata Asia/Calcutta', PKR: 'Asia/Karachi', BDT: 'Asia/Dhaka', LKR: 'Asia/Colombo', THB: 'Asia/Bangkok', MYR: 'Asia/Kuala_Lumpur', SGD: 'Asia/Singapore', HKD: 'Asia/Hong_Kong', JPY: 'Asia/Tokyo', KRW: 'Asia/Seoul', CNY: 'Asia/Shanghai', IDR: 'Asia/Jakarta', VND: 'Asia/Ho_Chi_Minh Asia/Saigon', PHP: 'Asia/Manila', ILS: 'Asia/Jerusalem', ZAR: 'Africa/Johannesburg', BRL: 'America/Sao_Paulo', MXN: 'America/Mexico_City', CAD: 'America/Toronto America/Vancouver America/Edmonton', AUD: 'Australia/Sydney Australia/Melbourne Australia/Brisbane Australia/Perth', NZD: 'Pacific/Auckland', CHF: 'Europe/Zurich', SEK: 'Europe/Stockholm', NOK: 'Europe/Oslo', DKK: 'Europe/Copenhagen', PLN: 'Europe/Warsaw', CZK: 'Europe/Prague', HUF: 'Europe/Budapest', RON: 'Europe/Bucharest', RSD: 'Europe/Belgrade', UAH: 'Europe/Kyiv Europe/Kiev', RUB: 'Europe/Moscow', EUR: 'Europe/Paris Europe/Berlin Europe/Madrid Europe/Rome Europe/Amsterdam Europe/Brussels Europe/Vienna Europe/Athens Europe/Dublin Europe/Lisbon Europe/Helsinki Europe/Sofia' };
try { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone, near = Object.keys(ZONES).find((c) => ZONES[c].split(' ').includes(zone)), kept = localStorage.getItem(KEY); code = [kept, near].find((c) => c && rateOf(rates, c)) ?? 'USD'; } catch { /* a private window: the dollar stands */ }

const calc = $('[data-goldcalc]'), field = (n) => $(`[name=${n}]`, calc), put = (n, v) => { $(`[data-sum=${n}]`, calc).textContent = money(lang, v, code); };
// Western and Arabic digits are both read.
const amount = (n) => Math.max(0, Number(field(n).value.replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660).replace('٫', '.')) || 0);
function sum() { const g = amount('weight'), metal = gram(now.usd, Number(field('karat').value)) * g * rateOf(rates, code), work = amount('work') * g; put('metal', metal); put('work', work); put('total', metal + work); $('[data-code]', calc).textContent = code; }
function paint() {
  for (const el of all('[data-gold]')) { const k = el.dataset.gold, usd = k === 'oz' ? now.usd : gram(now.usd, Number(k)), c = el.dataset.cur; el.textContent = c ? plain(lang, usd * rateOf(rates, c)) : lang === 'ar' && 'big' in el.dataset ? plain(lang, usd * rateOf(rates, code)) : money(lang, usd * rateOf(rates, code), code, k === 'oz' && code === 'USD'); }
  for (const el of all('[data-unit]')) el.textContent = names.of(code);
  const m = $('.moved'), c = now.bank ? null : change(lang, w, now.usd, prev); m.hidden = !c; if (c) { m.dataset.way = c.way; m.textContent = c.text; }
  sum();
}
const clock = (t) => new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'long', timeStyle: 'short' }).format(new Date(t)), say = (k) => { $('[data-when]').textContent = w[k].replace('{t}', clock(now.at)); };
if (pick) { pick.value = code; pick.addEventListener('change', () => { code = pick.value; try { localStorage.setItem(KEY, code); } catch { /* for this page only */ } paint(); }); }
for (const el of all('input,select', calc)) el.addEventListener('input', sum);

// One question to the price service when the page opens, then one every two minutes while it is looked at.
let asked = 0;
async function ask() {
  if (document.hidden || Date.now() - asked < 110e3) return;
  asked = Date.now();
  try {
    const r = await fetch('https://api.gold-api.com/price/XAU', { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) }), p = await r.json(), at = Date.parse(p.updatedAt);
    if (!r.ok || p.symbol !== 'XAU' || !(Math.abs(Date.now() - at) < 3 * 864e5) || at < Date.parse(now.at) || !believable(p.price, now)) throw new Error('not a price to show');
    now = { usd: p.price, at: new Date(at).toISOString() }; prev = before(G.days, now.at); paint(); say('read');
  } catch { if (!now.bank) say(Date.now() - Date.parse(now.at) > 36e5 ? 'saved' : 'read'); }
}
paint(); if (!now.bank) say('read'); ask(); setInterval(ask, 120e3); document.addEventListener('visibilitychange', ask);

// The chart: the period, and the day under the finger or the mouse. With the arrow keys it moves day by day.
const box = $('[data-chart]'); let rows = [], at = -1;
function draw(n) { const last = Date.parse(G.rows.at(-1)[0]); rows = G.rows.filter(([d]) => last - Date.parse(d) <= n * 864e5); at = -1; box.innerHTML = chart(rows, lang, w); for (const b of all('[data-span]')) b.setAttribute('aria-pressed', String(Number(b.dataset.span) === n)); wire(); }
function point(i) {
  at = Math.min(rows.length - 1, Math.max(0, i)); const pts = $('.ln', box).getAttribute('d').slice(1).split('L').map((p) => p.split(' ').map(Number)), [x, y] = pts[at], tip = $('.tip', box), dot = $('.dot.at', box), cross = $('.cross', box);
  for (const el of [tip, dot, cross]) el.hidden = false; cross.style.left = dot.style.left = `${x}%`; dot.style.top = `${y}%`; tip.style.left = `${Math.min(86, Math.max(14, x))}%`;
  const b = document.createElement('b'); b.textContent = money(lang, rows[at][1], 'USD'); tip.replaceChildren(b, new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(rows[at][0])));
}
function wire() {
  const plot = $('.plot', box), hide = () => { at = -1; for (const s of ['.tip', '.dot.at', '.cross']) $(s, box).hidden = true; };
  const find = (e) => { const r = plot.getBoundingClientRect(), t0 = Date.parse(rows[0][0]), t = t0 + ((e.clientX - r.left) / r.width) * (Date.parse(rows.at(-1)[0]) - t0); let best = 0; rows.forEach(([d], i) => { if (Math.abs(Date.parse(d) - t) < Math.abs(Date.parse(rows[best][0]) - t)) best = i; }); point(best); };
  plot.addEventListener('pointermove', find); plot.addEventListener('pointerdown', find); plot.addEventListener('pointerleave', hide); plot.addEventListener('blur', hide);
  plot.addEventListener('keydown', (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); point(at < 0 ? rows.length - 1 : at + s); } });
}
for (const b of all('[data-span]')) b.addEventListener('click', () => draw(Number(b.dataset.span)));
draw(92);
