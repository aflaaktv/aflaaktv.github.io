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
const ARTICLES = 'en:Articles|ar:المقالات|es:Artículos|pt:Artigos|fr:Articles|de:Artikel|it:Articoli|nl:Artikelen|ca:Articles|ru:Статьи|uk:Статті|bg:Статии|sr:Чланци|hr:Članci|sl:Članki|sk:Články|cs:Články|pl:Artykuły|hu:Cikkek|ro:Articole|sq:Artikuj|el:Άρθρα|tr:Makaleler|uz:Maqolalar|ka:სტატიები|he:מאמרים|fa:مقاله‌ها|hi:लेख|th:บทความ|vi:Bài viết|id:Artikel|ms:Artikel|fil:Mga artikulo|zh-Hans:文章|zh-Hant:文章|ja:記事|ko:기사|sv:Artiklar|no:Artikler|da:Artikler|fi:Artikkelit|is:Greinar|et:Artiklid|lt:Straipsniai';
const SIGNIN = 'en:Sign in|ar:تسجيل الدخول|es:Acceder|pt:Entrar|fr:Connexion|de:Anmelden|it:Accedi|nl:Inloggen|ca:Entra|ru:Войти|uk:Увійти|bg:Вход|sr:Пријава|hr:Prijava|sl:Prijava|sk:Prihlásiť sa|cs:Přihlásit se|pl:Zaloguj się|hu:Belépés|ro:Conectare|sq:Hyr|el:Σύνδεση|tr:Giriş yap|uz:Kirish|ka:შესვლა|he:כניסה|fa:ورود|hi:साइन इन|th:เข้าสู่ระบบ|vi:Đăng nhập|id:Masuk|ms:Log masuk|fil:Mag-sign in|zh-Hans:登录|zh-Hant:登入|ja:ログイン|ko:로그인|sv:Logga in|no:Logg inn|da:Log ind|fi:Kirjaudu|is:Skrá inn|et:Logi sisse|lt:Prisijungti';
for (const r of SIGNIN.split('|')) { const [c, t] = r.split(':'); ui[c].signIn = t; }
for (const r of ARTICLES.split('|')) { const [c, t] = r.split(':'); ui[c].articles = t; }
for (const r of SHARE.split('|')) { const [c, t] = r.split(':'); ui[c].send_on = t; }
export const mins = (lang, n) => (lang === 'ar' ? new Intl.NumberFormat('ar-u-nu-latn', { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(n) : fill(ui[lang].min, num(lang, n)));
export const locale = (lang) => (lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : lang === 'fa' ? 'fa-u-ca-gregory' : lang === 'th' ? 'th-u-ca-gregory' : lang);
// Day and hour of a coming film. The page turns it into the reader's own time (site.js).
export const moment = (lang, iso) => new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' }).format(new Date(iso));
export const month = (lang, m) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : lang === 'fa' ? 'fa-u-ca-gregory' : lang === 'th' ? 'th-u-ca-gregory' : lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${m}-01`));
export const date = (lang, d) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : lang === 'fa' ? 'fa-u-ca-gregory' : lang === 'th' ? 'th-u-ca-gregory' : lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
