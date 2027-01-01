// Subjects of the encyclopedia that are not a `cat` of the content files: they gather pieces by their topic.
// One place to add one: the home page and the encyclopedia pages read this list.
import { atlas, entries } from './atlas.js';
import { ui } from './ui.js';
export const subjects = [
  // The archaeology of every place, wherever the piece stands in the encyclopedia.
  { slug: 'archaeology', name: (lang) => ui[lang].arch, of: (e) => e.x.topic === 'arch' },
  // The science of materials: what was found in a crystal, what a model predicts, what can be made.
  { slug: 'science', name: (lang) => ui[lang].sci, of: (e) => e.x.topic === 'sci' },
];
export const subject = (slug) => subjects.find((s) => s.slug === slug);
// The pieces of a subject, newest first, in the reader's language where there is one: the same list the encyclopedia shows for a `cat`.
export const subjectEntries = (lang, s) => entries(lang).filter(s.of);
// A page of the encyclopedia lists so many pieces; the rest stand on page-2/, page-3/ and so on.
export const PER = 48, pagesOf = (cat) => Math.max(1, Math.ceil((subject(cat) ? subjectEntries('en', subject(cat)) : entries('en', cat)).length / PER));
