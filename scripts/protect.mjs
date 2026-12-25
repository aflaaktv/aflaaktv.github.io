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
  if (/\son[a-z]+=/i.test(h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/>[^<]*</g, '><').replace(/"[^"]*"/g, '""'))) throw new Error(`${f}: an event written inside the page would be blocked`);
  for (const [, a, code] of h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (code && !/\ssrc=/.test(a) && runs.test((a.match(/type="([^"]*)"/) ?? [, ''])[1])) hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  const csp = ["default-src 'none'", `script-src 'self' 'inline-speculation-rules'${[...hashes].map((x) => ' ' + x).join('')}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data:${mine}${club}`, ...(h.includes('id="mapdata"') ? ["worker-src 'self'"] : []), "font-src 'self'", `connect-src 'self'${service}${club}`, 'frame-src https://www.youtube-nocookie.com', "manifest-src 'self'", "base-uri 'none'", "form-action 'self'", ...(club.startsWith(' http:') ? [] : ['upgrade-insecure-requests'])].join('; ');
  if (!h.includes('<meta charset="utf-8">')) throw new Error(`${f}: no charset line to put the policy after`);
  fs.writeFileSync(f, h.replace('<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="strict-origin-when-cross-origin">`)); n++;
}
console.log(n, 'pages protected');
