// Sends one message with a code. Only our own database can call it.
import { say, internal, resend } from '../_shared/server.js';
import { codeLetter, askLetter, FROM } from '../_shared/letters.js';
Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST' || !(await internal(req))) return say(req, { error: 'no' }, 403);
    const { to, act, code, lang } = await req.json(), r = await resend('/emails', 'POST', { from: FROM, to: [to], ...(act === 'letter' ? askLetter({ code, lang }) : codeLetter({ act, code, lang })) });
    if (!r.ok) console.error('mail', r.status, r.body?.name); return say(req, { ok: r.ok }, r.ok ? 200 : 502);
  } catch (e) { console.error(e.message); return say(req, { error: 'try_again' }, 500); }
});
