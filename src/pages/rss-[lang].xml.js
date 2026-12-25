// A feed in every language: films, and the discoveries and articles that can be read in it.
import { videos, news, articles, text, abs, online } from '../lib/content.js';
import { langs, byCode, site } from '../data/langs.js';
import { ui } from '../data/ui.js';
const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const about = { en: 'Films, discoveries and science articles by the AFLAAK team: archaeology, science and space, each with its sources.', ar: 'أفلام واكتشافات ومقالات علمية من فريق أفلاك: آثار وعلوم وفضاء، ولكل منها مصادره.' };
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export function GET({ params: { lang } }) {
  const u = ui[lang], items = [...news.filter((n) => n[lang]?.body).map((n) => [n.date, n[lang], `news/${n.slug}/`]), ...articles.filter((n) => n[lang]?.body).map((n) => [n.date, n[lang], `articles/${n.slug}/`]), ...videos.map((v) => [online(v), text(v, lang), `films/${v.slug}/`]).filter(([, t]) => !t.untranslated && t.dek)].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)).slice(0, 60);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${byCode[lang].name}</title><link>${abs(lang, '')}</link><atom:link href="${site}/rss-${lang}.xml" rel="self" type="application/rss+xml" /><description>${x(about[lang] ?? [u.motto, u.themes, u.proof].join(' · '))}</description><language>${lang}</language><image><url>${site}/media/logo.png</url><title>${byCode[lang].name}</title><link>${abs(lang, '')}</link></image>${items.map(([d, t, p]) => `<item><title>${x(t.title)}</title><link>${abs(lang, p)}</link><guid>${abs(lang, p)}</guid><pubDate>${new Date(d).toUTCString()}</pubDate><description>${x(t.dek)}</description></item>`).join('')}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml' } });
}
