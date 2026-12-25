// The few things all functions share. No packages: only fetch, to our own project.
const env = (k) => globalThis.Deno?.env.get(k);
const URL_ = env('SUPABASE_URL');
const first = (j) => { try { return Object.values(JSON.parse(j))[0]; } catch { return undefined; } };
const SECRET = env('SUPABASE_SERVICE_ROLE_KEY') ?? first(env('SUPABASE_SECRET_KEYS'));
const PUBLIC = env('SUPABASE_ANON_KEY') ?? first(env('SUPABASE_PUBLISHABLE_KEYS'));
const ORIGINS = ['https://aflaak.tv', ...(env('AFLAAK_TEST_ORIGIN') ? [env('AFLAAK_TEST_ORIGIN')] : [])];
export const cors = (req) => { const o = req.headers.get('origin'); return { 'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0], Vary: 'Origin', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-kind, x-small-of', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400' }; };
export const say = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' } });
const auth = { apikey: SECRET, Authorization: `Bearer ${SECRET}` };
// Runs one of the srv_ functions of the database with the server key.
export async function db(fn, args = {}) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const t = await r.text(), j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error(j?.code === 'P0001' ? j.message : `db ${r.status}`); return j;
}
// Who is asking: Supabase Auth itself checks the session, so a forged, ended or signed-out one is refused.
export async function member(req) {
  const h = req.headers.get('authorization') ?? ''; if (!/^Bearer [\w.-]{20,4000}$/.test(h)) return null;
  const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: PUBLIC, Authorization: h } }); if (!r.ok) return null;
  const u = await r.json(); return u?.id && u.role === 'authenticated' ? { id: u.id, claims: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))) } : null;
}
export const internal = async (req) => { const k = req.headers.get('x-internal') ?? ''; return /^[0-9a-f]{64}$/.test(k) && (await db('srv_internal', { k })) === true; };
export const files = {
  put: async (bucket, path, bytes) => { const r = await fetch(`${URL_}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=3600' }, body: bytes }); if (!r.ok) throw new Error(`file ${r.status} ${await r.text()}`); await r.body?.cancel(); },
  move: async (from, to, path) => { const r = await fetch(`${URL_}/storage/v1/object/move`, { method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ bucketId: from, sourceKey: path, destinationKey: path, destinationBucket: to }) }); await r.text(); return r.ok; },
  remove: async (bucket, paths) => { if (!paths.length) return true; const r = await fetch(`${URL_}/storage/v1/object/${bucket}`, { method: 'DELETE', headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: paths }) }); await r.text(); return r.ok; },
};
// Puts every file where the rules want it.
export async function settle(owner = null) {
  let n = 0;
  for (const f of await db('srv_photo_work', { p_owner: owner })) {
    // The small copy (f.small) goes out with its picture; when that fails the picture serves alone. Taken back or deleted, it leaves the public place before the picture is reported as moved.
    let small = false, ok;
    if (f.act === 'publish') { small = !!f.small && await files.move('held', 'photos', f.small); ok = await files.move('held', 'photos', f.path); if (!ok && small) await files.move('photos', 'held', f.small); }
    else ok = (!f.small || ((await files.remove('photos', [f.small])) && (await files.remove('held', [f.small])))) && (f.act === 'delete' ? await files.remove(f.stored, [f.path]) : await files.move('photos', 'held', f.path));
    if (ok) { await db('srv_photo_done', { p_id: f.id, p_act: f.act, p_small: small }); n++; }
  }
  return n;
}
export const removeUser = async (id) => { const r = await fetch(`${URL_}/auth/v1/admin/users/${id}`, { method: 'DELETE', headers: auth }); await r.text(); return r.ok; };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export async function resend(path, method = 'GET', body) {
  const r = await fetch(`${env('RESEND_URL') ?? 'https://api.resend.com'}${path}`, { method, headers: { Authorization: `Bearer ${env('RESEND_API_KEY') ?? ''}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { ok: r.ok, status: r.status, body: j };
}
