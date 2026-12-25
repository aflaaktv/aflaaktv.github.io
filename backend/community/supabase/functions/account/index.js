// Deletes the caller's own account and files. The caller must have typed the password, or come through Google again, in the last ten minutes, so an open phone is not enough.
import { cors, say, member, db, files, removeUser } from '../_shared/server.js';
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  if (req.method !== 'POST') return say(req, { error: 'bad' }, 405);
  try {
    const u = await member(req); if (!u) return say(req, { error: 'sign_in' }, 401);
    const typed = (u.claims.amr ?? []).filter((a) => ['password', 'oauth'].includes(a.method)).map((a) => a.timestamp).sort().pop() ?? 0;
    if (Date.now() / 1000 - typed > 600) return say(req, { error: 'password_again' }, 403);
    const list = await db('srv_paths', { p_owner: u.id });
    for (const b of ['held', 'photos']) { const mine = list.filter((f) => f.stored === b).map((f) => f.path); for (let i = 0; i < mine.length; i += 100) if (!(await files.remove(b, mine.slice(i, i + 100)))) return say(req, { error: 'try_again' }, 500); }
    // The newsletter address goes too: the next run of `notify` finds nobody behind it. Removed here at once when possible.
    try { const { dropContact } = await import('../_shared/letters.js'); await dropContact(u.claims.email); } catch (e) { console.error(e.message); }
    if (!(await removeUser(u.id))) return say(req, { error: 'try_again' }, 500);
    return say(req, { gone: true });
  } catch (e) { console.error(e.message); return say(req, { error: 'try_again' }, 500); }
});
