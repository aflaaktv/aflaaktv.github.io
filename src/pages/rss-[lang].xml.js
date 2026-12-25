import { videos, news, articles, readLangs, abs, online } from '../lib/content.js';
import { byCode } from '../data/langs.js';
const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const getStaticPaths = () => readLangs.map((lang) => ({ params: { lang } }));
export function GET({ params: { lang } }) {
  const items = [...news.filter((n) => n[lang]?.body).map((n) => [n.date, n[lang], `news/${n.slug}/`]), ...articles.filter((n) => n[lang]?.body).map((n) => [n.date, n[lang], `articles/${n.slug}/`]), ...videos.filter((v) => v[lang]?.body).map((v) => [online(v), v[lang], `films/${v.slug}/`])].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)).slice(0, 60);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${byCode[lang].name}</title><link>${abs(lang, '')}</link><description>AFLAAK</description><language>${lang}</language>${items.map(([d, t, p]) => `<item><title>${x(t.title)}</title><link>${abs(lang, p)}</link><guid>${abs(lang, p)}</guid><pubDate>${new Date(d).toUTCString()}</pubDate><description>${x(t.dek)}</description></item>`).join('')}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml' } });
}
