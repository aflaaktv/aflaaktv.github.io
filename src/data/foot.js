// The footer's names for picture credits, community rules and terms, in every language but English and Arabic (foot.txt).
import fs from 'node:fs';
export const foot = Object.fromEntries(fs.readFileSync('src/data/foot.txt', 'utf8').trim().split('\n').slice(1).map((r) => { const [c, ...v] = r.split('|'); return [c, v]; }));
