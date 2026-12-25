// The site before 2027 had other addresses (/lang/de/articles/...). Each one that search engines or people may still hold opens the page that replaced it.
import fs from 'node:fs';
import path from 'node:path';
const has = fs.readdirSync('dist').filter((d) => fs.existsSync(`dist/${d}/films/index.html`)), site = 'https://aflaak.tv';
const to = { 'about/': 'about/', 'contact/': 'about/', 'articles/': fs.existsSync('dist/articles/index.html') ? 'articles/' : 'news/', 'videos/': 'films/', 'videos/the-logbook-of-merer/': 'films/merer-diary/', 'evidence/merer-stone-transport/': 'films/merer-diary/', 'knowledge/giza/': 'films/pyramids/', 'articles/ai-predictions-new-materials/': 'films/ai-materials/', 'articles/how-old-is-the-great-sphinx/': 'films/sphinx-age/', 'articles/roman-telescope-orion-nebula/': 'films/orion-roman/', '': '' };
let n = 0;
const lead = (file, c, url) => {
  fs.mkdirSync(path.dirname(file), { recursive: true }); n++;
  fs.writeFileSync(file, `<!doctype html><html lang="${c}"><head><meta charset="utf-8"><title>AFLAAK | aflaak.tv</title><link rel="canonical" href="${site}${url}"><meta http-equiv="refresh" content="0;url=${url}"><script>location.replace(${JSON.stringify(url)}+location.hash)</script></head><body><a href="${url}">aflaak.tv</a></body></html>`);
};
for (const old of fs.readFileSync('src/data/old-paths.txt', 'utf8').trim().split('\n')) {
  const file = `dist/${old}index.html`; if (fs.existsSync(file)) continue;
  const [, code = 'en', rest] = old.match(/^lang\/([^/]+)\/(.*)$/) ?? [, 'en', old];
  const c = { 'zh-hk': 'zh-Hant', 'zh-tw': 'zh-Hant', 'zh-hant': 'zh-Hant', 'zh-hans': 'zh-Hans' }[code] ?? code.split('-')[0], base = c !== 'en' && has.includes(c) ? `/${c}/` : '/';
  let url = base + to[rest]; if (to[rest] === undefined || !fs.existsSync(`dist${url}index.html`)) url = base;
  lead(file, c, url);
}
// Pages of the new site that are no longer there open the front page of the same language.
for (const gone of ['sky']) for (const c of ['en', ...has]) { const base = c === 'en' ? '/' : `/${c}/`, file = `dist${base}${gone}/index.html`; if (!fs.existsSync(file)) lead(file, c, base); }
// English is the site's plain address; whoever writes /en/ gets it, also when the browser speaks another language.
fs.mkdirSync('dist/en', { recursive: true }); fs.writeFileSync('dist/en/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>AFLAAK | aflaak.tv</title><link rel="canonical" href="${site}/"><script>try{localStorage.setItem("lang","en")}catch(e){}location.replace("/"+location.hash)</script><meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">aflaak.tv</a></body></html>`);
console.log(n, 'old addresses lead to their new pages');
