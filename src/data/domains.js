// The twelve fields of the encyclopedia as the home page shows them. Every one is a real page of the site.
// The number of pieces (n) only puts the fields in order under the search. It is never shown: no page tells how many pieces a section holds.
import { atlas, count, entries } from './atlas.js';
import { ui } from './ui.js';
import { sectionWords } from './section-words.js';
import { pieces, sections, paths } from './paths.js';
import { videos, news, articles } from '../lib/content.js';
import { subject } from './subjects.js';
const all = [...videos, ...news, ...articles];
// The places the map draws: every piece that carries the place of its story.
const placed = all.filter((x) => Array.isArray(x.place) && x.place.length === 2).length;
const cat = (c) => ({ to: `encyclopedia/${c}/`, n: () => count(c) });
const sub = (s) => ({ to: `encyclopedia/${s}/`, n: () => entries('en').filter(subject(s).of).length });
// A page under /topics/: the sections of the menu, and the ones that stand inside another (earth and nature).
const section = (slug) => { const s = [...sections, ...paths].find((x) => x.slug === slug); return { to: s.to, n: () => pieces('en', s).length }; };
export const domains = (lang) => {
  const A = atlas(lang), w = sectionWords[lang];
  return [
    { id: 'civilizations', name: A.cats.civilizations, ...cat('civilizations') },
    { id: 'archaeology', name: ui[lang].arch, ...sub('archaeology') },
    { id: 'space', name: A.cats.space, ...cat('space') },
    { id: 'science', name: ui[lang].sci, ...sub('science') },
    { id: 'tech', name: w.tech, ...cat('tech') },
    { id: 'earth', name: A.cats.earth, ...cat('earth') },
    { id: 'nature', name: ui[lang].nature, ...section('earth-nature') },
    { id: 'humans', name: A.cats.humans, ...cat('humans') },
    { id: 'economy', name: w.economy, ...cat('economy') },
    { id: 'discoveries', name: A.cats.discoveries, ...cat('discoveries') },
    { id: 'geography', name: ui[lang].map, to: 'map/', n: () => placed },
    { id: 'unexplained', name: A.cats.unexplained, ...cat('unexplained') },
  ];
};
