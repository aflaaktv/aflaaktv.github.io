// Prices in Egyptian pounds, with the same price beside it in the reader's currency.
// The rates come from one file in the site (src/data/rates.json), renewed at build
// time; the reader's browser never asks another site. A rate older than seven days
// is not shown: the pounds stand alone until a fresh rate arrives.
export const ABOUT = {
  ar: 'نحو', en: 'about', de: 'ca.', es: 'unos', fr: 'environ', it: 'circa', pl: 'ok.', ru: 'около',
};
export const localeOf = (lang) => (lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : lang);
// Spanish, Italian and Polish leave a four-figure number ungrouped in Intl; the guides
// group it (1.830, 1 830), so grouping is asked for always, with a plain fallback.
const grouped = (lang, extra = {}) => {
  try { return new Intl.NumberFormat(localeOf(lang), { useGrouping: 'always', ...extra }); }
  catch { return new Intl.NumberFormat(localeOf(lang), { useGrouping: true, ...extra }); }
};
export const group = (lang, n) => grouped(lang, { maximumFractionDigits: 0 }).format(n);
// The pound price as the guides write it: "EGP 1,830", in Arabic "1,830 جنيه".
export const egpText = (lang, n) => (lang === 'ar' ? `${group(lang, n)} جنيه` : `EGP ${group(lang, n)}`);
// A converted price, rounded as an estimate should be: whole units, except under ten.
export function converted(lang, egp, code, rates) {
  const rate = rates?.[code];
  if (!rate || code === 'EGP') return '';
  const value = egp * rate;
  const digits = Math.abs(value) < 10 ? 2 : 0;
  // Arabic names the currency in words (14 دولار أمريكي); the other languages use its sign.
  return grouped(lang, { style: 'currency', currency: code, currencyDisplay: lang === 'ar' ? 'name' : 'symbol', minimumFractionDigits: 0, maximumFractionDigits: digits }).format(value);
}
export const aboutText = (lang, egp, code, rates) => {
  const c = converted(lang, egp, code, rates);
  return c ? `(${ABOUT[lang] ?? '≈'} ${c})` : '';
};
// Fresh for seven days from the day the source dated the rate.
export const fresh = (data, now = Date.now()) => {
  const at = Date.parse(data?.updated ?? '');
  return Number.isFinite(at) && now - at <= 7 * 864e5;
};
// A price written out in a text: "EGP 700" or "700 جنيه" / "700 جنيهًا". The number may
// carry any thousands separator; it is written again with the language's own.
const PRICE = /EGP\s+(\d{1,3}(?:[.,\u00a0\u202f ]\d{3})+|\d+)|\b(\d{1,3}(?:[.,\u00a0\u202f ]\d{3})+|\d+)\s+(جنيهًا|جنيه)(?![\p{L}])/gu;
export const hasPrices = (text) => { PRICE.lastIndex = 0; return PRICE.test(text ?? ''); };
const amount = (s) => Number(s.replace(/[.,\u00a0\u202f ]/g, ''));
// Wraps every price in a piece of HTML (tags are left alone) and puts the dollar
// equivalent beside it. The reader's own currency replaces it in the browser
// (src/scripts/currency.js); with no script, the dollar stands.
export function annotate(html, lang, data) {
  const show = fresh(data) ? data.rates : null;
  const wrap = (text) => text.replace(PRICE, (m, a, b, word) => {
    const n = amount(a ?? b);
    const shown = a ? `EGP ${group(lang, n)}` : `${group(lang, n)} ${word}`;
    const conv = show ? aboutText(lang, n, 'USD', show) : '';
    return `<span class="price" data-egp="${n}">${shown}${conv ? `<span class="conv"> ${conv}</span>` : ''}</span>`;
  });
  return html.split(/(<[^>]*>)/g).map((part) => (part.startsWith('<') ? part : wrap(part))).join('');
}
// One price outside a text (cards, plans, the calculator), with the dollar beside it.
export const priceTag = (lang, n, data) => { const c = fresh(data) ? aboutText(lang, n, 'USD', data.rates) : ''; return `<span class="price" data-egp="${n}">${egpText(lang, n)}${c ? `<span class="conv"> ${c}</span>` : ''}</span>`; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// The same for a plain text (the dek and the "in short" lines).
export const annotateText = (text, lang, data) => annotate(esc(text ?? ''), lang, data);
