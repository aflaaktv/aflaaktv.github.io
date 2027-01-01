import fs from 'node:fs';
import raw from '../data/youtube.json';
import { langs, byCode, href, site } from '../data/langs.js';
import { ui } from '../data/ui.js';
import { attach } from './tr.js';
import { pages } from '../data/pages.js';
const now = new Date();
const mods = (g) => Object.values(g).map((m) => m.default);
export const videos = mods(import.meta.glob('../../content/videos/*.js', { eager: true }))
  .filter((v) => !v.held || process.env.AFLAAK_HELD)
  // A video's own number is called `id` in its file. Here it is `yid`, because `id` is the Indonesian text.
  .map(({ id, ...v }) => ({ ...v, yid: id }))
  .sort((a, b) => (a.date < b.date ? 1 : -1));
// Sources that neither the article nor its verdicts cite come last and are named in `more`, so the page can set them apart.
for (const v of videos) { const body = (v.en?.body ?? '') + (v.ar?.body ?? ''), said = new Set([...(v.en?.claims ?? []), ...(v.ar?.claims ?? [])].map((c) => c[4])), all = Object.entries(v.sources ?? {}); v.more = body ? all.map(([k]) => k).filter((k) => !body.includes(`[${k}]`) && !said.has(k)) : []; if (v.more.length) v.sources = Object.fromEntries([...all.filter(([k]) => !v.more.includes(k)), ...all.filter(([k]) => v.more.includes(k))]); }
// Newest day first; inside a day the story with the smallest `rank` leads (1 = the main story of that day).
const newest = (a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : (a.rank ?? 5) - (b.rank ?? 5) || ((a.event ?? '') < (b.event ?? '') ? 1 : -1));
// Chinese and Japanese are read at about 450 signs a minute, and Thai writes no spaces between its words.
export const minutes = (body) => { let t = body, n = 0; for (const [sign, pace] of [[/[\u3040-\u30ff\u3400-\u9fff]/g, 450], [/[\u0e00-\u0e7f]/g, 900]]) { n += (t.match(sign) ?? []).length / pace; t = t.replace(sign, ' '); } return Math.max(1, Math.round(n + (t.match(/[\p{L}\p{N}][^\s]*/gu) ?? []).length / 200)); };
export const news = mods(import.meta.glob('../../content/news/*.js', { eager: true })).sort(newest);
// Longer science articles (content/articles). The section stays out of the menu, the home page and the sitemap until the first one exists.
export const articles = mods(import.meta.glob('../../content/articles/*.js', { eager: true })).sort(newest);
attach([...videos, ...news, ...articles]);
// Source numbers belong in the text. The line under a title, the short points and "what we know" also stand on cards, in search and in shared links, where a mark like [s1] means nothing.
const plain = (t) => t.replace(/\s*\[[a-z]{1,8}\d+\]/g, '');
for (const x of [...news, ...articles]) for (const { code } of langs) { const a = x[code]; if (!a) continue; if (a.dek) a.dek = plain(a.dek); for (const k of ['short', 'known', 'unknown']) if (Array.isArray(a[k])) a[k] = a[k].map((t) => (typeof t === 'string' ? plain(t) : t)); }
// The news page holds the newest stories; once there are more, every month gets a page of its own.
export const SHOW = 40;
export const newsMonths = news.length > SHOW ? [...new Set(news.map((n) => n.date.slice(0, 7)))] : [];
// The list of articles: so many on a page.
export const ARTICLES = 48, articlePages = Math.max(1, Math.ceil(articles.length / ARTICLES));
export const films = videos.filter((v) => v.kind === 'film');
export const shorts = videos.filter((v) => v.kind === 'short');
// The two languages that the team writes in. The pages about the site itself: src/data/pages.js.
export const full = ['en', 'ar'];
// The languages that a film article, story or article can be read in, and the one a reader of `lang` gets.
export const tongues = (x) => langs.map((l) => l.code).filter((c) => x[c]?.body);
// The languages with verdicts of their own: the evidence page and the quiz are made of them.
export const claimLangs = langs.map((l) => l.code).filter((c) => pages.evidence[c] && videos.some((v) => v[c]?.body));
export const best = (x, lang) => (x[lang]?.body ? lang : 'en');
const some = (list) => langs.map((l) => l.code).filter((c) => list.some((x) => x[c]?.body));
export const newsLangs = some(news), articleLangs = some(articles), readLangs = some([...videos, ...news, ...articles]);
const thisYear = now.getFullYear();
// A film page may go online before its film (`opens`: the moment the film is out, `written`: the day the page went online). Until then the page shows the date in place of the player.
export const opened = (v) => !v.opens || now >= new Date(v.opens);
export const online = (v) => (v.opens && v.written) || v.date;
// The day the article went online. Those of the first films came with the site on 24 December 2026; a later film's article comes with the film.
export const posted = (v) => v.written ?? (v.date > '2026-12-24' ? v.date : '2026-12-24');
export const yearsAgo = (v) => (v.year < 0 ? thisYear - v.year - 1 : thisYear - v.year);
const clean = (t) => t.replace(/\s*#[\p{L}\p{N}_]+/gu, '').replace(/^["“«„](.*)["”»“]$/u, '$1').trim();
// Which paragraphs of the YouTube description hold the story (the rest is credits, links and calls to subscribe).
const pick = { 'y-wSgkiMtnU': [-2], '_sPnK-My5TY': [-1], '773xpMCzNvw': [0, 1], 'zzUPRb2DJzY': [0, 2], 'i-GwtPlFvLw': [0, 2], 'JX-hO_7ZUw4': [0, 1], gEE_nUZ3r7Q: [0, 2], 'Qj-CDDdImNw': [0, 1], GDJ2RfBwQ7I: [0, 1], EX68mMur9wc: [0, 1], c8rV63l_IRc: [0, 2], OogqT3ilP_w: [0, 2], ER9w5ke8t1M: [0, 1], 'y0Gj_PoSL5Q': [0, 1], t1XY6yxCaeM: [0, 3] };
const credit = /CC BY|Wikimedia|Pexels|Mixkit|doi:|EA 58|Geoarchaeology|PNAS|Retraction Watch|Joseph DePasquale|https?:|▶|\/\s*aflaak|Binghamton|Live Science|NPR|Wikipedia/;
// Our own short texts for the pages that YouTube has no translation for: video|language|title|text
const extra = {};
for (const r of fs.readFileSync('src/data/extra.txt', 'utf8').split('\n')) { const [v, l, t, d, c] = r.split('|'); if (d) (extra[v] ??= {})[l] = { t, d, c: c?.split(';') }; }
// Localised title, text and chapters. YouTube's own translations are the source for the languages without a full article.
export function text(v, lang) {
  const y = raw[v.yid]?.[byCode[lang].yt] ?? {}, en = raw[v.yid]?.en ?? {};
  const add = extra[v.yid]?.[lang];
  const own = v[lang]?.body ? v[lang] : undefined;
  const same = lang !== 'en' && y.p && y.p.slice(0, 60) === en.p?.slice(0, 60);
  const paras = (y.p ?? '').split('\n').slice(...(pick[v.yid] ?? [0])).filter((p) => p.length > 24 && !credit.test(p));
  const chapters = (y.c || '').split('\n').filter(Boolean).map((c) => { const [, t, l] = c.match(/^(\d+:\d\d)\s+(.*)$/) ?? []; return t && { at: t.split(':').reduce((a, b) => a * 60 + +b, 0), t: t.replace(/^0(\d)/, '$1'), label: l }; }).filter(Boolean).map((c, i) => (add?.c ? { ...c, label: add.c[i] } : c));
  const fr = (t) => (lang === 'fr' ? t?.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : t);
  const title = own?.title ?? (add?.t || clean(same && y.t === en.t ? v.en.title : y.t || v.en.title));
  const dek = own?.dek ?? add?.d ?? (same ? '' : paras[0]?.length < 90 && paras[1] ? paras.splice(0, 2).join(' ') : paras.shift() ?? '');
  return { title: fr(title), dek: fr(dek), paras: same || add ? [] : paras.map(fr), chapters, full: !!own, untranslated: !own && !add && (same || !y.p) };
}
export const abs = (lang, path) => site + href(lang, path);
export const thumb = (v, q = 'maxresdefault') => `https://i.ytimg.com/vi/${v.yid}/${v.kind === 'film' ? q : 'hq720'}.jpg`;
export const watch = (v, at) => (v.kind === 'film' ? `https://www.youtube.com/watch?v=${v.yid}${at ? `&t=${at}s` : ''}` : `https://www.youtube.com/shorts/${v.yid}`);
export const langPaths = (list = langs.map((l) => l.code)) => list.map((c) => ({ params: { lang: c === 'en' ? undefined : c }, props: { lang: c } }));
// A discovery and the films that go with it: the ones its file names in `films`, else the nearest of the same subject. A film page shows the same pairs from the other side.
const near = (list, x) => list.filter((y) => y !== x && y.topic === x.topic).slice(0, 2);
export const filmsOf = (n) => { const own = (n.films ?? []).map((s) => videos.find((v) => v.slug === s)).filter(Boolean); return own.length ? own : near(videos, n).slice(0, 1); };
export const newsOf = (v) => { const own = news.filter((n) => n.films?.includes(v.slug)); return (own.length ? own : near(news, v)).slice(0, 3); };
export const levelKey = (n) => `lv${n}`;
export const topicName = (lang, t) => ui[lang][t];
