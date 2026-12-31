// The reader's currency on a page with prices. The rates are already in the page
// (renewed at build time); nothing is asked of another site. The choice is kept in
// this browser only. Past seven days the conversions and the choice go away and the
// pounds stand alone, even on a page built while the rate was fresh.
import { aboutText, egpText, fresh } from '../lib/currency.js';

const KEY = 'aflaak-currency';
const pick = document.querySelector('[data-currency]');
const raw = document.getElementById('rates')?.textContent;
const data = raw ? JSON.parse(raw) : null;
const lang = data?.lang ?? document.documentElement.lang;
let code = 'USD';
try {
  const kept = localStorage.getItem(KEY);
  if (kept && data?.rates?.[kept] > 0) code = kept;
} catch { /* private window: the dollar stands */ }

function apply() {
  const show = data && fresh(data) && code !== 'EGP';
  for (const el of document.querySelectorAll('[data-egp]')) {
    let conv = el.querySelector(':scope > .conv');
    const text = show ? aboutText(lang, Number(el.dataset.egp), code, data.rates) : '';
    if (!text) { conv?.remove(); continue; }
    if (!conv) { conv = document.createElement('span'); conv.className = 'conv'; el.append(conv); }
    conv.textContent = ` ${text}`;
  }
  if (pick) {
    pick.value = code;
    const bar = pick.closest('.curbar');
    if (bar) bar.hidden = !(data && fresh(data));
  }
  const note = document.querySelector('.cur-note');
  if (note) note.hidden = !(data && fresh(data));
}
pick?.addEventListener('change', () => {
  code = pick.value;
  try { localStorage.setItem(KEY, code); } catch { /* kept for this page only */ }
  apply();
});

// The ticket calculator: ticked places, the people, and the plan buttons that tick
// a whole plan at once. The total is in pounds first, then in the chosen currency.
const calc = document.querySelector('[data-calc]');
if (calc) {
  const items = [...calc.querySelectorAll('[data-item]')];
  const adults = calc.querySelector('[data-adults]');
  const students = calc.querySelector('[data-students]');
  const out = calc.querySelector('.calc-total');
  const count = (input) => Math.min(50, Math.max(0, Math.floor(Number(input?.value) || 0)));
  // Two tickets of the same place exclude each other: ticking one takes the other off.
  const pairs = [['saqqara', 'saqqara-all'], ['abusimbel', 'abusimbel-festival']];
  calc.addEventListener('change', (e) => { const id = e.target.dataset?.item; if (e.target.checked) for (const p of pairs) if (p.includes(id)) for (const i of items) if (i !== e.target && p.includes(i.dataset.item)) i.checked = false; }, true);
  const total = () => {
    let sum = 0;
    for (const item of items) {
      if (!item.checked) continue;
      sum += Number(item.dataset.price) * count(adults);
      if (item.dataset.student) sum += Number(item.dataset.student) * count(students);
    }
    out.dataset.egp = sum;
    out.querySelector('.egp-total').textContent = egpText(lang, sum);
    apply();
  };
  for (const item of items) item.addEventListener('change', () => {
    for (const b of calc.querySelectorAll('[data-plan]')) b.setAttribute('aria-pressed', 'false');
    total();
  });
  for (const input of [adults, students]) input?.addEventListener('input', total);
  for (const button of calc.querySelectorAll('[data-plan]')) button.addEventListener('click', () => {
    const plan = new Set(button.dataset.plan.split(' '));
    for (const item of items) item.checked = plan.has(item.dataset.item);
    for (const b of calc.querySelectorAll('[data-plan]')) b.setAttribute('aria-pressed', String(b === button));
    total();
  });
  total();
} else {
  apply();
}
