// Tells Bing, Yandex, Seznam and Naver (IndexNow) which pages exist. Google reads sitemap.xml instead.
import { indexNowKey as key } from '../src/config.js';
const index = await fetch('https://aflaak.tv/sitemap.xml').then((r) => r.text());
const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const pages = files.some((f) => f.includes('sitemap-'))
  ? (await Promise.all(files.map((f) => fetch(f).then((r) => r.text())))).flatMap((t) => [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))
  : files;
const urls = [...new Set(pages)];
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'aflaak.tv', key, keyLocation: `https://aflaak.tv/${key}.txt`, urlList: urls.slice(0, 10000) }) });
console.log('IndexNow', r.status, urls.length, 'pages');
