// The weekly letter: asking for it, and confirming it from the mailbox.
import { community } from '../community/config.js';
const call = async (fn, body) => { const r = await fetch(`${community.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: community.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); const t = await r.text(); return t ? JSON.parse(t) : null; };
export async function ask(f) {
  const b = f.querySelector('button'), i = f.querySelector('input'), n = f.querySelector('.mailnote'); if (b.disabled) return; b.disabled = true; f.classList.remove('wrong');
  try { await call('letter_ask', { p_email: i.value, p_lang: f.dataset.letter }); n.textContent = f.dataset.sent; f.classList.add('sent'); } catch { n.textContent = f.dataset.again; f.classList.add('wrong'); b.disabled = false; }
}
export function confirm() {
  const key = location.hash.slice(1), $ = (x) => document.getElementById(x); if (!/^[0-9a-f]{48}$/.test(key)) return;
  history.replaceState(null, '', location.pathname); $('okh').textContent = $('okh').dataset.ok; $('okl').textContent = $('okl').dataset.ok; $('okp').hidden = false; const form = document.querySelector('.mailme.page'); form.hidden = true;
  $('oky').onclick = async () => { const b = $('oky'); b.disabled = true; let ok = null; try { ok = await call('letter_yes', { p_key: key }); } catch {} if (ok === null) { b.disabled = false; $('okl').textContent = form.dataset.again; return; } $('okp').hidden = true; $('okl').textContent = ok ? b.dataset.done : b.dataset.fail; form.hidden = ok; };
}
