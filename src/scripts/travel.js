// The search on the home page and the travel page: one box, two tabs. Travel looks through the places and
// their guides, the encyclopedia through every piece. Both read the site's own search
// (search.js), which forgives accents, the Arabic article and a slip of the hand; its
// texts are loaded when the box is first touched.
import { norm, index } from './search.js';
const form = document.getElementById('travel-search');
if (form) {
  const input = document.getElementById('travel-q-input'), hits = document.getElementById('travel-hits'), title = document.getElementById('travel-q');
  const set = JSON.parse(document.getElementById('travel-index').textContent);
  let tab = form.querySelector('[aria-pressed=true]').dataset.tab, books, loading;
  const load = () => (loading ??= fetch(`${globalThis.AFLAAK_BASE ?? '/'}find/${set.lang}.json`).then((r) => r.json()).then((data) => {
    const isGuide = (r) => set.guides.some((g) => r[1].endsWith(`/articles/${g}/`));
    // The country is what people mean by its own name; every other place carries the text of its guide.
    const rows = set.travel.map(({ t, to, pic }, i) => { const g = data.rows.find((r) => r[1] === to); return [t, to, '', i && g ? g[3] : '', pic, [], '', '', g ? `${g[0]} ${g[8] ?? ''}` : '']; });
    books = { travel: index({ rows }), enc: index({ rows: data.rows.filter((r) => !isGuide(r) && r[4]) }) };
  }).catch(() => { loading = undefined; }));
  const row = (r) => { const li = document.createElement('li'), a = document.createElement('a'), im = document.createElement('img'), s = document.createElement('span'); a.href = r.url; im.src = `/photo/${r.pic}-400.webp`; im.alt = ''; im.width = im.height = 48; s.textContent = r.title; a.append(im, s); li.append(a); return li; };
  const show = () => {
    const q = input.value.trim();
    if (!q || !books) { hits.hidden = true; hits.replaceChildren(); return; }
    let found = books[tab].find(q).map((x) => x.r);
    const start = found.filter((r) => norm(r.title).split(/\s+/).some((x) => x.replace(/^ال/, '').startsWith(norm(q).replace(/^ال/, ''))));
    found = [...start, ...found.filter((r) => !start.includes(r))].slice(0, 5);
    if (found.length) hits.replaceChildren(...found.map(row));
    else { const li = document.createElement('li'); li.className = 'none'; li.textContent = set.none; hits.replaceChildren(li, ...books[tab].rows.slice(0, 3).map(row)); }
    hits.hidden = false;
  };
  form.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    form.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const q = tab === 'travel' ? form.dataset.qTravel : form.dataset.qEnc;
    if (title) title.textContent = q; input.placeholder = q; input.setAttribute('aria-label', q);
    load().then(show); input.focus();
  }));
  input.addEventListener('focus', load, { once: true });
  input.addEventListener('input', () => load().then(show));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!input.value.trim()) { location.href = tab === 'travel' ? form.dataset.egypt : form.dataset.enc; return; }
    await load(); show();
    const first = hits.querySelector('li:not(.none):first-child a');
    if (first) location.href = first.href;
  });
}
