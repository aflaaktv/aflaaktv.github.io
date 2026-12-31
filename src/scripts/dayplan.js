// The day plan: the buttons show two, four or seven days with their ticket total.
const box = document.getElementById('plan');
if (box) {
  const pick = (n) => {
    box.querySelectorAll('[data-days]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.days === String(n))));
    box.querySelectorAll('[data-day]').forEach((d) => { d.hidden = Number(d.dataset.day) > n; });
    box.querySelectorAll('[data-sum]').forEach((s) => { s.hidden = s.dataset.sum !== String(n); });
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-days]'); if (b) pick(Number(b.dataset.days)); });
  const asked = () => { const m = /^#plan-(2|4|7)$/.exec(location.hash); if (m) { pick(Number(m[1])); box.scrollIntoView(); } return m; };
  asked() || pick(4);
  addEventListener('hashchange', asked);
}
