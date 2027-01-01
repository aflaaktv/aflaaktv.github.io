// The search of the site. It loads with the first press of the search button: src/pages/find/[lang].json.js holds one row for each piece and each claim.
// It finds a word without its accents or its Arabic article, forgives a slip of a letter or two, ranks titles first, and answers a whole question with the nearest pieces.
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7\u064b-\u0655\u0640\u0670]/g, '').replace(/[\u200c\u200d]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ı/g, 'i').replace(/ς/g, 'σ').replace(/ß/g, 'ss').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const cut = (s) => s.split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean), packed = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/;
// The number of slips between two words, or more than `most` when it is not worth counting on.
const slips = (a, b, most) => { if (Math.abs(a.length - b.length) > most) return 9; let p = [...Array(b.length + 1).keys()], pp; for (let i = 1; i <= a.length; i++) { const r = [i]; let low = i; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (pp && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], pp[j - 2] + 1); low = Math.min(low, r[j]); } if (low > most) return 9; pp = p; p = r; } return p[b.length]; };
export function index(data) {
  const rows = data.rows.map(([title, url, kind, body, pic, cats, state, day, also = '']) => ({ title, url, kind, body, pic, cats, state, day, T: norm(title), A: norm(also), B: norm(body) }));
  // The words a slip is measured against: those of the titles first, then all the others.
  let books; const words = (f) => [...new Set(rows.flatMap((r) => cut(f(r))))].filter((w) => w.length > 2 && !packed.test(w)), known = () => (books ??= [words((r) => `${r.T} ${r.A}`), words((r) => r.B)]);
  const has = (r, w) => r.T.includes(w) || r.A.includes(w) || r.B.includes(w);
  const terms = (q) => cut(norm(q)).filter((w, i, l) => l.length < 2 || w.length > 1 || packed.test(w) || /\p{N}/u.test(w)).flatMap((w) => {
    const bare = /^ال.{3,}/.test(w) ? w.slice(2) : /^[وبلفك]ال.{3,}/.test(w) ? w.slice(3) : w; if (rows.some((r) => has(r, bare))) return [bare];
    if (packed.test(w) && w.length > 2) { const two = [...w].slice(0, -1).map((c, i) => c + [...w][i + 1]); return two.filter((x) => rows.some((r) => has(r, x))); }
    const most = bare.length >= 8 ? 2 : bare.length >= 4 ? 1 : 0; let near = null, d = most + 1; if (most) for (const book of known()) { if (near) break; for (const v of book) { const n = slips(bare, v, most) + (v[0] === bare[0] ? 0 : 0.5); if (n < d) { d = n; near = v; } } }
    return [near ?? bare];
  });
  return {
    rows,
    find(q, { cat = '', state = '', sort = '' } = {}) {
      const list = rows.filter((r) => (!cat || r.cats.includes(cat)) && (!state || r.state === state)), w = [...new Set(terms(q))]; let out;
      if (!w.length) out = norm(q).trim() ? [] : list.filter((r) => r.pic).map((r) => ({ r, k: '' }));
      else {
        const weigh = w.map((x) => Math.log(1 + rows.length / (rows.filter((r) => has(r, x)).length || 0.5))), sum = weigh.reduce((a, b) => a + b);
        const all = list.map((r) => { let hit = 0, s = 0, k = ''; w.forEach((x, i) => { const t = r.T.indexOf(x); let v = t === 0 || (t > 0 && !/[\p{L}\p{N}]/u.test(r.T[t - 1])) ? 8 : t > 0 ? 5 : r.A.includes(x) ? 5 : 0; if (r.B.includes(x)) { v += 1; k ||= x; } if (v) hit += weigh[i]; s += v * weigh[i]; }); return { r, k, hit: hit / sum, s: s / sum + (r.pic ? 1 : 0) }; }).filter((x) => x.hit > 0);
        const near = all.filter((x) => x.hit > 0.6); out = (near.length ? near : all.filter((x) => x.hit > 0.4)).sort((a, b) => b.hit * 6 + b.s - a.hit * 6 - a.s);
      }
      if (sort === 'new') out = [...out].sort((a, b) => (a.r.day < b.r.day ? 1 : a.r.day > b.r.day ? -1 : 0));
      return out;
    },
  };
}
// The rows for a reader: those in the language of the page, and after them, from the English file, the pieces that have no text in that language yet.
export async function rowsFor(lang) {
  const get = (l) => fetch(`${globalThis.AFLAAK_BASE ?? '/'}find/${l}.json`).then((r) => r.json()), data = await get(lang); if (!data.more) return data;
  const key = (u) => u.replace(/^.*?\/(?=(films|news|articles)\/)/, ''), have = new Set(data.rows.map((r) => key(r[1]))), en = await get('en').catch(() => null);
  return { ...data, rows: [...data.rows, ...(en?.rows ?? []).filter((r) => r[4] && !have.has(key(r[1])))] };
}
// The piece of the text around the word that was found, as it is written there.
function around(t, k) {
  let n = '', at = -1; const from = []; if (k) for (let i = 0; i < t.length && at < 0; i++) { const c = norm(t[i]); for (let j = 0; j < c.length; j++) from.push(i); n += c; if (n.endsWith(k)) at = from[n.length - k.length]; }
  let a = Math.max(0, at - 50), b = Math.min(t.length, a + 150); if (a) { const x = t.slice(a, at).search(/\s/); if (x >= 0) a += x + 1; } if (b < t.length) { const x = t.slice(Math.max(at + k.length, a), b).search(/\s\S*$/); if (x > 0) b = Math.max(at + k.length, a) + x; }
  return `${a ? '…' : ''}${t.slice(a, b).trim()}${b < t.length ? '…' : ''}`;
}
export async function open(lang) {
  const d = document.querySelector('#search'), q = d.querySelector('#q'), hits = d.querySelector('.hits');
  const data = await rowsFor(lang), book = index(data), W = data.w;
  const pick = (name, label, all) => { const s = document.createElement('select'); s.setAttribute('aria-label', label); s.append(...[['', all], ...name].map(([v, t]) => new Option(t, v))); return s; };
  const bar = document.createElement('div'), seen = (o, f) => Object.entries(o).filter(([k]) => book.rows.some((r) => f(r, k))); bar.className = 'sift';
  const cat = pick(seen(W.cats, (r, k) => r.cats.includes(k)), W.subject, `${W.subject}: ${W.all}`), state = pick(seen(W.states, (r, k) => r.state === k), W.state, `${W.state}: ${W.all}`), sort = pick([['new', W.newest]], W.best, W.best);
  bar.append(cat, state, sort); d.querySelector('form').after(bar);
  const row = ({ r, k }) => `<li><a href="${r.url}"${r.pic ? ' class="pic"' : ''}>${r.pic ? `<img src="/photo/${r.pic}-400.webp" alt="" loading="lazy" width="84" height="84">` : ''}<span class="hit"><b>${esc(r.title)}</b><small>${esc([r.kind, W.cats[r.cats[0]], W.states[r.state]].filter(Boolean).join(' · '))}</small><span>${esc(around(r.body, k))}</span></span></a></li>`;
  const show = () => { const f = book.find(q.value, { cat: cat.value, state: state.value, sort: sort.value }); hits.innerHTML = f.length ? f.slice(0, q.value.trim() ? 20 : 6).map(row).join('') : `<li class="none">${esc(W.none)}</li>${book.find('').slice(0, 5).map(row).join('')}`; };
  q.oninput = cat.onchange = state.onchange = sort.onchange = show; show();
}
