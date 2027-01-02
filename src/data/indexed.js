// Which languages search engines may index (2027-01-02, owner's order: hide the
// weak/incomplete languages from Google until they are complete).
//
// Measured on main b6423c4 (2027-01-02): 227 pieces (188 articles, 19 news,
// 20 films/Shorts). A translated piece is one file in content/tr/<lang>/.
//   hi, id, ko, zh-Hans, zh-Hant   132/227 = 58%
//   de, es, fr                      65/227 = 29%
//   it, pl, ru                      52/227 = 23%
//   da, fi, is, no, sv              50/227 = 22%
//   ja, pt 49 · uk 48 · cs, hr, sk, sl 47 · fa, fil, ms, th, vi 42 (18-22%)
//   bg, ca, el, et, he, hu, ka, lt, nl, ro, sq, sr, tr, uz   36/227 = 16%
// English and Arabic are written in full. No other language is complete, so
// the bar is set at half the catalogue: a language returns to search when it
// holds at least 50% of the pieces (today: 114) — add its code below, nothing
// else changes. Hidden languages stay fully readable at their own addresses;
// they only get noindex, leave the sitemaps and leave every hreflang set.
// Do NOT add them to robots.txt: a blocked page cannot show Google its noindex.
export const indexedLangs = ['en', 'ar', 'hi', 'id', 'ko', 'zh-Hans', 'zh-Hant'];
const set = new Set(indexedLangs);
export const isIndexed = (code) => set.has(code);
export const indexedOnly = (codes) => codes.filter(isIndexed);
