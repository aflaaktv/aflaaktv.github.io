// POST a JPEG: it is checked, rebuilt without hidden data and kept in the private bucket. With X-Small-Of: ID it is the small copy of the caller's own picture that was sent a moment ago. POST {} : puts the caller's own approved photos in their public place.
import { cleanJpeg } from '../_shared/jpeg.js';
import { cors, say, member, db, files, settle } from '../_shared/server.js';
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  if (req.method !== 'POST') return say(req, { error: 'bad' }, 405);
  try {
    const u = await member(req); if (!u) return say(req, { error: 'sign_in' }, 401);
    if ((req.headers.get('content-type') ?? '').startsWith('application/json')) { await req.body?.cancel(); return say(req, { moved: await settle(u.id) }); }
    if (req.headers.get('content-type') !== 'image/jpeg' || +(req.headers.get('content-length') ?? 1e9) > 600000) { await req.body?.cancel(); return say(req, { error: 'photo' }, 400); }
    const of = req.headers.get('x-small-of'); if (of !== null) {
      if (!/^[0-9a-f-]{36}$/.test(of)) { await req.body?.cancel(); return say(req, { error: 'photo' }, 400); }
      let c; try { c = cleanJpeg(new Uint8Array(await req.arrayBuffer()), { maxSide: 700, maxBytes: 200000 }); } catch { return say(req, { error: 'photo' }, 400); }
      const path = await db('srv_photo_small', { p_owner: u.id, p_id: of, p_bytes: c.bytes.length }); await files.put('held', path, c.bytes); await db('srv_photo_small', { p_owner: u.id, p_id: of, p_bytes: c.bytes.length, p_done: true });
      return say(req, { small: true });
    }
    const kind = req.headers.get('x-kind') === 'avatar' ? 'avatar' : 'post';
    let p; try { p = cleanJpeg(new Uint8Array(await req.arrayBuffer()), kind === 'avatar' ? { maxSide: 512, maxBytes: 150000 } : {}); } catch { return say(req, { error: 'photo' }, 400); }
    const row = await db('srv_photo_add', { p_owner: u.id, p_kind: kind, p_w: p.w, p_h: p.h, p_bytes: p.bytes.length });
    try { await files.put('held', row.path, p.bytes); } catch (e) { console.error(e.message); await db('srv_photo_done', { p_id: row.id, p_act: 'delete' }); return say(req, { error: 'try_again' }, 500); }
    return say(req, { id: row.id, w: p.w, h: p.h });
  } catch (e) { const m = e.message ?? ''; const known = /^[a-z_]{2,20}$/.test(m); if (!known) console.error(m); return say(req, { error: known ? m : 'try_again' }, known ? 400 : 500); }
});
