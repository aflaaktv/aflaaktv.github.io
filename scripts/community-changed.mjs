// Has the community changed since the site was built? Compares the mark of the live posts with the mark on the site (community/p/list.json).
// A text that a member or a moderator removed has to leave its page and the site map soon, and a new one has to reach the search engines.
import { appendFileSync } from 'node:fs';
import { community } from '../src/community/config.js';
let changed = false;
if (community.open) {
  const { state } = await import('../src/community/pages.js');
  const r = await fetch(`https://aflaak.tv/community/p/list.json?${Date.now()}`, { signal: AbortSignal.timeout(20000) });
  if (r.ok) { const [now, up] = [await state(), (await r.json()).state]; changed = now !== up; } else console.log('no list on the site:', r.status);
}
console.log(changed ? 'the community has changed' : 'nothing new');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
