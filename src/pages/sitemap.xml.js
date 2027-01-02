// The sitemap index: one file per language (see src/lib/sitemap.js).
import { langs, site } from '../data/langs.js';
import { news, articles } from '../lib/content.js';
import { isIndexed } from '../data/indexed.js';
export function GET() {
  const mod = [news[0].date, articles[0]?.date ?? ''].sort().pop();
  const out = langs.filter((l) => isIndexed(l.code)).map((l) => `<sitemap><loc>${site}/sitemap-${l.code}.xml</loc><lastmod>${mod}</lastmod></sitemap>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${out.join('\n')}\n</sitemapindex>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
