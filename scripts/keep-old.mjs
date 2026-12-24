// A browser keeps a page for ten minutes, so just after an update it can still ask for the style and script files of the version before.
// This step takes them from the live site and publishes them once more, for three days. _a/list.json remembers when each file was last in use.
import fs from 'node:fs';
const live = 'https://aflaak.tv/_a/', dir = 'dist/_a/', now = Date.now(), list = Object.fromEntries(fs.readdirSync(dir).map((f) => [f, now]));
const get = async (f) => { const r = await fetch(live + f, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${f}: ${r.status}`); return Buffer.from(await r.arrayBuffer()); };
let kept = 0;
try {
  const old = JSON.parse(await get(`list.json?${now}`));
  for (const [f, t] of Object.entries(old)) if (!(f in list) && /^[\w-][\w.-]*\.(css|js|mjs|woff2?|webp)$/.test(f) && now - t < 3 * 864e5) try { fs.writeFileSync(dir + f, await get(f)); list[f] = t; kept++; } catch (e) { console.log('not kept', e.message); }
} catch (e) { console.log('no older files taken over:', e.message); }
fs.writeFileSync(`${dir}list.json`, JSON.stringify(list)); console.log(kept, 'files of the version before stay online');
