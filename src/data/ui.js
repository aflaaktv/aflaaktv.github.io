import fs from 'node:fs';
const [head, ...rows] = fs.readFileSync('src/data/ui.txt', 'utf8').trim().split('\n');
const keys = head.slice(1).split('|');
export const ui = {};
for (const r of rows) { const [c, ...v] = r.split('|'); ui[c] = Object.fromEntries(keys.map((k, i) => [k, v[i]])); }
export const num = (lang, n) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang === 'fa' ? 'fa' : lang, { maximumFractionDigits: 0 }).format(n);
export const fill = (s, n) => s.replace('{n}', n);
export const year = (lang, y) => fill(ui[lang][y < 0 ? 'bc' : 'ad'], lang === 'fa' ? new Intl.NumberFormat('fa', { useGrouping: false }).format(Math.abs(y)) : String(Math.abs(y)));
// "3,350 years ago": rounded to what a dating can bear, and worded by the plural rules of each language.
const near = (n) => (n < 500 ? n : n < 2000 ? Math.round(n / 10) * 10 : n < 3500 ? Math.round(n / 50) * 50 : n < 10000 ? Math.round(n / 100) * 100 : Math.round(n / 1000) * 1000);
export const ago = (lang, n) => { if (n < 5) return ui[lang].today; const s = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang, { numeric: 'always' }).format(-near(n), 'year'); return s[0].toLocaleUpperCase(lang === 'tr' ? 'tr' : undefined) + s.slice(1); };
const SHARE = 'en:Share|ar:شارك|es:Compartir|pt:Compartilhar|fr:Partager|de:Teilen|it:Condividi|nl:Delen|ca:Comparteix|ru:Поделиться|uk:Поділитися|bg:Споделяне|sr:Подели|hr:Podijeli|sl:Deli|sk:Zdieľať|cs:Sdílet|pl:Udostępnij|hu:Megosztás|ro:Distribuie|sq:Shpërndaje|el:Κοινοποίηση|tr:Paylaş|uz:Ulashish|ka:გაზიარება|he:שיתוף|fa:هم‌رسانی|hi:शेयर करें|th:แชร์|vi:Chia sẻ|id:Bagikan|ms:Kongsi|fil:Ibahagi|zh-Hans:分享|zh-Hant:分享|ja:共有|ko:공유|sv:Dela|no:Del|da:Del|fi:Jaa|is:Deila|et:Jaga|lt:Bendrinti';
for (const r of SHARE.split('|')) { const [c, t] = r.split(':'); ui[c].send_on = t; }
export const date = (lang, d) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : lang === 'fa' ? 'fa-u-ca-gregory' : lang === 'th' ? 'th-u-ca-gregory' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
