// The sections of the site, in the order of the menu and of the home page. This list is the one place to change:
// a new section is one line here and one column of names in sections.txt. Menu, home page, page of its own, doors and site map follow.
// name: the column in sections.txt; topics: what it gathers by the topic of a file; mine: the subjects (cat) it gathers as well;
// cats: the subjects of the encyclopedia its page leads to; within: the page stays, but stands inside another section.
// A section without any piece stays hidden everywhere until the first one is there, or until it gets `open: true`.
// to: the address when the section has a page built by hand (travel/); otherwise it is topics/<slug>/.
import { videos, news, articles } from '../lib/content.js';
import { sectionWords } from './section-words.js';
import { tw, guideTours } from './travel.js';
import { entries } from './atlas.js';
const LIST = [
  { slug: 'ancient-history', name: 'history', pic: 'valley', topics: ['egypt', 'arch', 'hist'], cats: ['civilizations', 'mysteries', 'humans', 'claims'], also: 'map' },
  { slug: 'space-science', name: 'space', pic: 'orion', topics: ['space', 'sci', 'nature'], cats: ['space', 'discoveries', 'earth', 'theories', 'unexplained'], also: 'news' },
  { slug: 'technology', name: 'tech', pic: 'bismuth', topics: ['tech'], mine: ['tech'], cats: ['tech', 'engineering'] },
  { slug: 'economy', name: 'economy', pic: 'tutmask', topics: ['econ'], mine: ['economy'], cats: ['economy'] },
  { slug: 'travel', to: 'travel/', pic: 'giza' },
  { slug: 'earth-nature', name: 'nature', pic: 'vent', topics: ['nature'], cats: ['earth'], also: 'map', within: 'space-science' },
  { slug: 'geography', name: 'geo', pic: 'earth', topics: ['geo'], cats: ['earth'] },
  { slug: 'human-body', name: 'body', pic: 'vitruvianman', topics: ['body'], cats: ['humans'] },
  { slug: 'china', name: 'china', topics: ['china'], cats: ['civilizations', 'engineering'] },
];
const has = (p) => (x) => p.topics.includes(x.topic) || (p.mine ?? []).some((c) => x.cat?.includes(c));
const all = LIST.filter((p) => p.topics).map((p) => ({ ...p, to: p.to ?? `topics/${p.slug}/`, name: (lang) => sectionWords[lang][p.name], films: videos.filter((v) => v.kind === 'film' && has(p)(v)), shorts: videos.filter((v) => v.kind === 'short' && has(p)(v)), news: news.filter(has(p)), articles: articles.filter(has(p)) }))
  .filter((p) => p.open || p.films.length + p.shorts.length + p.news.length + p.articles.length);
// Every page under /topics/.
export const paths = all.filter((p) => p.to.startsWith('topics/'));
// The sections as the reader meets them.
export const sections = LIST.filter((p) => !p.within).map((p) => (p.topics ? all.find((x) => x.slug === p.slug) : { ...p, name: (lang) => tw(lang).travel })).filter(Boolean);
export const pathOf = (topic) => all.find((p) => p.topics.includes(topic));
// The pieces of a section, newest first and those in the reader's own language ahead of the rest; a section with subjects of its own starts with those that have one as their main subject. The travel guides have a section of their own.
export const pieces = (lang, p, dirs) => { const list = entries(lang).filter((e) => !(e.dir === 'articles' && guideTours[e.x.slug]) && (!p || has(p)(e.x)) && (!dirs || dirs.includes(e.dir))), own = list.filter((e) => e.lang === lang); if (p?.mine) for (const l of [own, list]) l.sort((a, b) => p.mine.includes(b.cat[0]) - p.mine.includes(a.cat[0])); return [...own, ...list.filter((e) => e.lang !== lang)]; };
// News and articles in turn, so that a day with ten articles still shows its news.
export const fresh = (lang, n, p) => { const a = pieces(lang, p, ['news']), b = pieces(lang, p, ['articles']), out = []; for (let i = 0; out.length < n && (a[i] || b[i]); i++) out.push(...[a[i], b[i]].filter(Boolean)); return out.slice(0, n); };
