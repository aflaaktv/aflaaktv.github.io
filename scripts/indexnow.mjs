// Tells Bing, Yandex, Seznam and Naver (IndexNow) which pages exist. Google reads sitemap.xml instead.
import fs from 'node:fs';
import { indexNowKey as key } from '../src/config.js';
const urls = [...new Set([...fs.readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))];
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'aflaak.tv', key, keyLocation: `https://aflaak.tv/${key}.txt`, urlList: urls.slice(0, 10000) }) });
console.log('IndexNow', r.status, urls.length, 'pages');
