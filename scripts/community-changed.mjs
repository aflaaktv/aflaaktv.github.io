// Has the community changed since the site was built? Compares the mark of the live posts with the mark on the site (community/p/list.json).
// A text that a member or a moderator removed has to leave its page and the site map soon, and a new one has to reach the search engines.
// Comments: one that was removed or edited builds the site at once, new ones wait until the last build is an hour old and go in together.
import { appendFileSync } from 'node:fs';
import { community } from '../src/community/config.js';
let changed = false;
if (community.open) {
  const { state, marks } = await import('../src/community/pages.js'), up = async (name) => { const r = await fetch(`https://aflaak.tv/community/p/${name}.json?${Date.now()}`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) console.log(`no ${name} on the site:`, r.status); return r.ok ? r.json() : null; };
  const list = await up('list'), talk = await up('comments'); if (list) changed = list.state !== (await state());
  if (talk) { const now = await marks(), old = talk.comments; if (Object.entries(old).some(([id, m]) => now[id] !== m)) changed = true; else if (Object.keys(now).some((id) => !(id in old)) && Date.now() - new Date(talk.built) > 55 * 6e4) changed = true; }
}
console.log(changed ? 'the community has changed' : 'nothing new');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
