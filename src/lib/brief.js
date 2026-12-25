// The text under a page's title in search results: whole sentences up to the length that is shown there, or whole words when the first sentence is longer.
export function brief(s, lang) {
  s = s.replace(/\s+/g, ' ').trim(); const dense = /^(zh|ja|ko)/.test(lang), most = dense ? 90 : 165, least = dense ? 35 : 70; if (s.length <= most) return s;
  let out = ''; for (const { segment } of new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(s)) { if ((out + segment).trimEnd().length > most) break; out += segment; }
  // "30 v. Chr." or "Mr." is no end of a sentence.
  if (out.trim().length >= least && !/(^|\s)\S{1,3}\.$/.test(out.trim())) return out.trim();
  out = ''; for (const { segment } of new Intl.Segmenter(lang, { granularity: 'word' }).segment(s)) { if ((out + segment).length > most - 1) break; out += segment; }
  return `${out.replace(/[\s,;:،؛、，(«“"–—-]+$/u, '')}…`;
}
