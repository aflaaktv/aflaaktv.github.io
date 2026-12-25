// The words of the votes, of a visitor's place in the daily game and of the film's minutes in comments: one line for a language in votes.txt, in the order of its first line.
import table from './votes.txt?raw';
import { ui } from './ui.js';
import { guess } from './guess.js';
const [head, ...rows] = table.trim().split('\n').map((r) => r.split('|'));
head[0] = head[0].slice(1);
export const votes = Object.fromEntries(rows.map(([code, ...w]) => { if (w.length !== head.length || w.some((s) => !s.trim())) throw new Error(`votes.txt: ${code} has ${w.length} texts, ${head.length} are needed`); return [code, Object.fromEntries(head.map((k, i) => [k, w[i]]))]; }));
for (const l of Object.keys(ui)) if (!votes[l]) throw new Error(`votes.txt: ${l} is missing`);
// What a vote needs in the reader's browser (src/scripts/poll.js).
export const pollWords = (lang) => { const { ask, pick, says, votes: n, rule, hint, err } = votes[lang], u = ui[lang]; return { ask, pick, says, votes: n, rule, hint, err, mine: guess[lang].mine, talk: u.joinIn, lv: [0, 1, 2, 3, 4].map((k) => u[`lv${k}`]) }; };
