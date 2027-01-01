// Last step of the build: every page gets a content security policy. The browser then runs only the site's own script file
// and the few inline scripts whose fingerprint is written here, so text that slips into a page can never run as code.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { api } from '../src/config.js';
import { community } from '../src/community/config.js';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const runs = /^(|module|speculationrules|text\/javascript|application\/javascript)$/, service = /^https:/.test(api) ? ' https://script.google.com https://script.googleusercontent.com' : '';
let n = 0;
for (const f of walk('dist').filter((f) => f.endsWith('.html') && !/\/google[0-9a-f]+\.html$/.test(f))) {
  const h = fs.readFileSync(f, 'utf8'), hashes = new Set(), here = community.url && (community.open || /\/community\//.test(f));
  const club = here && /^http/.test(community.url) ? ' ' + community.url : '', mine = here ? ' blob:' : ''; // the community's own server, and photos chosen on this device
  // The page is read tag by tag, so that a word a member wrote ("onclick=", "<script>") inside a title or a description is never taken for the page's own code.
  for (const [tag, a, code] of h.matchAll(/<script((?:"[^"]*"|'[^']*'|[^"'>])*)>([\s\S]*?)<\/script>|<!--[\s\S]*?-->|<[a-z!/](?:"[^"]*"|'[^']*'|[^"'>])*>/gi)) {
    if (/\son[a-z]+\s*=/i.test((a ?? tag).replace(/"[^"]*"|'[^']*'/g, '""'))) throw new Error(`${f}: an event written inside the page would be blocked`);
    if (code && !/\ssrc=/.test(a) && runs.test((a.match(/type="([^"]*)"/) ?? [, ''])[1])) hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
  const csp = ["default-src 'none'", `script-src 'self' 'inline-speculation-rules'${[...hashes].map((x) => ' ' + x).join('')}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data:${mine}${club}`, ...(h.includes('id="mapdata"') || h.includes('id="cbar"') || h.includes('data-club') ? ["worker-src 'self'"] : []), "font-src 'self'", `connect-src 'self'${service}${club}${h.includes('id="gold-data"') ? ' https://api.gold-api.com' : ''}`, 'frame-src https://www.youtube-nocookie.com', "manifest-src 'self'", "base-uri 'none'", "form-action 'self'", ...(club.startsWith(' http:') ? [] : ['upgrade-insecure-requests'])].join('; ');
  if (!h.includes('<meta charset="utf-8">')) throw new Error(`${f}: no charset line to put the policy after`);
  fs.writeFileSync(f, h.replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="strict-origin-when-cross-origin">`)); n++;
}
console.log(n, 'pages protected');
