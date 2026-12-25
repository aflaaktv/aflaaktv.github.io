// Points of "Guess the Artifact": 50 for the place and 50 for the time.
// Place: full points inside the area that the museum gives, plus 250 km; after that they fall with every kilometre (about 30 at 1,000 km, 5 at 5,000 km).
// Time: full points inside the museum's dates, and a little around them; the older the object, the more years are forgiven.
const rad = Math.PI / 180;
export const km = ([a, b], [c, d]) => { const h = Math.sin(((c - a) * rad) / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); };
export const off = (y, [from, to]) => (y < from ? from - y : y > to ? y - to : 0);
const fall = (far, free, slope) => (far <= free ? 50 : Math.min(49, Math.round(50 * Math.exp(-(far - free) / slope))));
export function score(at, year, piece) {
  const far = Math.max(0, km(at, piece.at) - piece.r), years = off(year, piece.y), age = 2026 - (piece.y[0] + piece.y[1]) / 2;
  const place = fall(far, 250, 2000), time = fall(years, 20 + age * 0.02, 180 + age * 0.17);
  return { far: Math.round(far), years: Math.round(years), place, time, all: place + time };
}
// Five squares for a half: gold for won, black for lost. Five gold ones only for full points.
export const squares = (n) => { const k = n >= 50 ? 5 : Math.min(4, Math.round(n / 10)); return '🟨'.repeat(k) + '⬛'.repeat(5 - k); };
