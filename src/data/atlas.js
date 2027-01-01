// The encyclopedia: every film, story and article under one or two subjects, with one state of the evidence for its main question.
// In a content file: cat: ['civilizations', 'mysteries'] (the first one is its main subject), state: 'debated'. Words in every language: atlas.txt.
import fs from 'node:fs';
import { langs } from './langs.js';
import { videos, news, articles, text, best, posted } from '../lib/content.js';
import { picOf } from './pictures.js';
import { ui } from './ui.js';
import { sectionWords } from './section-words.js';
export const CATS = ['civilizations', 'mysteries', 'discoveries', 'space', 'earth', 'humans', 'engineering', 'theories', 'unexplained', 'claims', 'tech', 'economy'];
const OWN = CATS.length - 2; // the last two take the name of their section
export const STATES = ['established', 'strong', 'active', 'hypothesis', 'debated', 'fringe', 'unverified', 'conspiracy', 'debunked'];
const keys = ['title', 'lead', 'subject', 'state', 'known', 'none', 'best', 'newest', 'cats', 'states'], named = (list, s) => Object.fromEntries(s.split(';').map((t, i) => [list[i], t]));
const words = Object.fromEntries(fs.readFileSync('src/data/atlas.txt', 'utf8').trim().split('\n').filter((r) => !r.startsWith('#')).map((r) => { const [c, ...t] = r.split('|'); const o = Object.fromEntries(keys.map((k, i) => [k, t[i]])); if (t.length !== keys.length || t.some((x) => !x) || o.cats.split(';').length !== OWN || o.states.split(';').length !== STATES.length) throw new Error(`src/data/atlas.txt: texts missing for ${c}`); return [c, { ...o, cats: { ...named(CATS, o.cats), tech: sectionWords[c].tech, economy: sectionWords[c].economy }, states: named(STATES, o.states) }]; }));
for (const l of langs) if (!words[l.code]) throw new Error(`src/data/atlas.txt: no line for ${l.code}`);
export const atlas = (lang) => words[lang];
const all = [...videos.map((x) => ['films', x, posted(x)]), ...news.map((x) => ['news', x, x.date]), ...articles.map((x) => ['articles', x, x.date])]
  .map(([dir, x, day]) => ({ dir, x, day, pic: picOf(x), cat: x.cat, state: x.state })).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
for (const { x } of all) if (!x.cat?.length || x.cat.some((c) => !CATS.includes(c)) || !STATES.includes(x.state)) throw new Error(`${x.slug}: its file needs cat (one or two of ${CATS.join(', ')}) and state (one of ${STATES.join(', ')})`);
// One row for each piece, in the reader's language where it has one.
export const entries = (lang, cat) => all.filter((e) => !cat || e.cat.includes(cat)).map((e) => { const own = e.dir === 'films' ? lang : best(e.x, lang), t = e.dir === 'films' ? text(e.x, lang) : e.x[own]; return { ...e, lang: own, title: t.title, dek: t.dek, path: `${e.dir}/${e.x.slug}/`, kind: ui[own][e.dir === 'films' && e.x.kind === 'short' ? 'shorts' : e.dir] }; });
export const used = CATS.filter((c) => all.some((e) => e.cat.includes(c)));
export const count = (c) => all.filter((e) => e.cat.includes(c)).length;
export const usedStates = STATES.filter((s) => all.some((e) => e.state === s));
// A subject with fewer than three pieces has its page, but search engines are not sent to it yet.
export const thin = (c) => count(c) < 3;
export const latest = (c) => all.find((e) => !c || e.cat.includes(c)).day;
