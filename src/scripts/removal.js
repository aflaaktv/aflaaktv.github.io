// The form on /community/remove/. It needs no account and reads none.
const f = document.querySelector('#removal'), w = JSON.parse(document.querySelector('#rwords').textContent), say = f.querySelector('.problem'), b = f.querySelector('button'), done = document.querySelector('#done'), soon = document.querySelector('#soon');
// The address of the text the visitor came from, when it is one of ours.
try { const u = new URL(new URLSearchParams(location.search).get('link') ?? ''); if (u.host === location.host) f.elements.link.value = u.href.slice(0, 400); } catch {}
f.addEventListener('change', () => { const hot = f.elements.reason.value === 'intimate'; soon.hidden = !hot; f.elements.said.required = !!f.elements.reason.value && !hot; });
f.addEventListener('submit', async (ev) => {
  ev.preventDefault(); say.textContent = ''; b.disabled = true; const v = (n) => f.elements[n].value.trim();
  try {
    let r; try { r = await fetch(`${f.dataset.url}/rest/v1/rpc/ask_removal`, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: f.dataset.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_link: v('link'), p_reason: v('reason'), p_said: v('said'), p_name: v('name'), p_email: v('email'), p_true: f.elements.sure.checked }) }); } catch { throw new Error('offline'); }
    const j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.message); done.textContent = w.done.replace('{n}', j); done.hidden = false; f.hidden = true; done.focus();
  } catch (x) { say.textContent = w.e[x.message] ?? w.e.try_again; } finally { b.disabled = false; }
});
