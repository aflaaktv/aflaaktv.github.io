// A time written in a comment under a film ("at 12:40") opens the film on YouTube at that moment. Digits of Arabic and Persian count too.
// A film is written as "id,length in seconds,the moment it comes out": see playable().
export const playable = (v) => (v?.kind === 'film' && v.dur ? `${v.id},${v.dur},${v.opens ?? ''}` : undefined);
export const filmOf = (s) => { const [id, dur, opens] = (s ?? '').split(','); return id && (!opens || Date.now() >= Date.parse(opens)) ? { id, dur: +dur } : null; };
const D = '[0-9\u0660-\u0669\u06f0-\u06f9]', TIME = new RegExp(`(?<![0-9\u0660-\u0669\u06f0-\u06f9:.,/@#-])((?:${D}{1,2}:)?${D}{1,2}:${D}{2})(?![0-9\u0660-\u0669\u06f0-\u06f9:]|[.,]${D}|\\s*(?:[ap]\\.?m\\b|UTC|GMT|ص(?![\u0621-\u064a])|م(?![\u0621-\u064a])))`, 'giu');
const num = (s) => +s.replace(/[^0-9]/g, (c) => c.charCodeAt(0) & 15);
export function minutes(t, film) {
  if (!film) return [t]; const out = []; let at = 0;
  for (const m of t.matchAll(TIME)) { const p = m[1].split(':').map(num), s = p.reduce((a, b) => a * 60 + b, 0); if (p.slice(1).some((x) => x > 59) || s < 1 || s >= film.dur) continue; out.push(t.slice(at, m.index), { t: m[1], url: `https://www.youtube.com/watch?v=${film.id}&t=${s}s` }); at = m.index + m[1].length; }
  out.push(t.slice(at)); return out.filter((x) => x !== '');
}
