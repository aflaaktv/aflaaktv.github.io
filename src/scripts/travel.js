// Home search: two tabs (travel, encyclopedia) over one box.
// Travel matches the ready guides; the encyclopedia tab goes to its page.
const form = document.getElementById('travel-search');
if (form) {
  const input = document.getElementById('travel-q-input');
  const hits = document.getElementById('travel-hits');
  const days = document.getElementById('travel-days');
  const title = document.getElementById('travel-q');
  const index = JSON.parse(document.getElementById('travel-index').textContent);
  let tab = 'travel';
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    days.hidden = tab !== 'travel';
    const q = tab === 'travel' ? form.dataset.qTravel : form.dataset.qEnc;
    if (q) { title.textContent = q; input.placeholder = q; input.setAttribute('aria-label', q); }
    hits.hidden = true;
  }));
  days.querySelectorAll('[data-days]').forEach((b) => b.addEventListener('click', () => {
    days.querySelectorAll('[data-days]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    location.href = form.dataset.egypt + '#days-' + b.dataset.days;
  }));
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const found = q ? index.filter((x) => x.kind === tab && x.t.toLowerCase().includes(q)) : [];
    hits.replaceChildren(...found.map((x) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = x.to; a.textContent = x.t; li.append(a); return li;
    }));
    hits.hidden = !found.length;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = hits.querySelector('a');
    location.href = first ? first.href : (tab === 'travel' ? form.dataset.egypt : form.dataset.enc);
  });
}
