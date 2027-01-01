// One language's pages. Hreflang alternates live in each page's head.
import { langs } from '../data/langs.js';
import { sitemapEntries } from '../lib/sitemap.js';
export const getStaticPaths = () => langs.map((l) => ({ params: { lang: l.code } }));
export async function GET({ params: { lang } }) {
  const out = (await sitemapEntries()).filter((e) => e.lang === lang).map((e) => e.xml);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${out.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
