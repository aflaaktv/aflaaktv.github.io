// Called by our own database when a member with a bell has news, and every five minutes for what is left over. Sends one locked message to each of the member's devices.
import { say, db, internal } from '../_shared/server.js';
import { lock, pass, pair } from '../_shared/webpush.js';
const FROM = 'mailto:aflaak-community@googlegroups.com';
Deno.serve(async (req) => {
  if (req.method !== 'POST' || !(await internal(req).catch(() => false))) return say(req, { error: 'bad' }, 403);
  try {
    let key = await db('srv_push_keys'); if (!key) { const p = await pair(); key = await db('srv_push_keys', { p_public: p.pub, p_private: p.priv }); }
    let sent = 0;
    for (const m of await db('srv_push_work')) {
      const text = JSON.stringify({ n: m.n, k: m.kind, w: String(m.who).slice(0, 40), p: m.post, g: m.page, c: m.comment });
      await Promise.all((m.to ?? []).map(async (d) => {
        let state = 'no';
        try {
          const r = await fetch(d.endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { Authorization: await pass(d.endpoint, key, FROM), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal' }, body: await lock(JSON.stringify({ ...JSON.parse(text), l: d.lang }), d.key, d.auth) });
          await r.body?.cancel(); state = r.ok ? 'ok' : r.status === 404 || r.status === 410 ? 'gone' : 'no'; if (r.ok) sent++; else if (state === 'no') console.error('push', r.status);
        } catch (e) { console.error('push', String(e.name ?? 'error')); }
        await db('srv_push_done', { p_id: d.id, p_state: state });
      }));
    }
    return say(req, { sent });
  } catch (e) { console.error('push', String(e.message ?? '').slice(0, 80)); return say(req, { error: 'try_again' }, 500); }
});
