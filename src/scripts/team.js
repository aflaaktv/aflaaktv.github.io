// The team's own browsers look at the site all day and are not visitors. Any page opened once with #team at the end of its address leaves this browser out of every count, until #team-off. The mark stays in the browser and is sent nowhere.
export const team = () => { try { return localStorage.getItem('aflaak-team') === '1'; } catch { return false; } };
export function mark() {
  const h = location.hash; if (h !== '#team' && h !== '#team-off') return; const on = h === '#team';
  try { if (on) localStorage.setItem('aflaak-team', '1'); else localStorage.removeItem('aflaak-team'); } catch {}
  history.replaceState(null, '', location.pathname + location.search);
  const p = document.createElement('p'), ar = document.documentElement.lang === 'ar', ok = team() === on; p.setAttribute('role', 'status');
  p.textContent = !ok ? (ar ? 'هذا المتصفح لا يحفظ العلامة.' : 'This browser cannot keep the mark.') : on ? (ar ? 'لن تُحسب الزيارات من هذا المتصفح.' : 'Visits from this browser are not counted.') : ar ? 'تُحسب الزيارات من هذا المتصفح من جديد.' : 'Visits from this browser are counted again.';
  p.style.cssText = 'position:fixed;inset:auto 16px 110px;z-index:99;margin:auto;width:fit-content;max-width:calc(100vw - 32px);padding:14px 22px;border-radius:4px;background:#fff;color:#111;font-weight:600;box-shadow:0 8px 30px #0008';
  document.body.append(p); setTimeout(() => p.remove(), 9000);
}
