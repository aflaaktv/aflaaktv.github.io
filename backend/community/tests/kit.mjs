// Shared by the tests: talks to the local copy over HTTP exactly as a browser (or an attacker) would, and stands in for the mail service.
import http from 'node:http'; import { execFileSync } from 'node:child_process'; import { createHash, createHmac, randomBytes } from 'node:crypto';
export const API = 'http://127.0.0.1:54321', KEY = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'; // the fixed key of every local copy, not a secret
export const sql = (q) => execFileSync('psql', ['postgresql://postgres:postgres@127.0.0.1:54322/postgres', '-qAtX', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' }).trim();
export const box = { mails: [], contacts: new Map(), broadcasts: [], list: [] };
export const post = http.createServer((q, r) => { let b = ''; q.on('data', (c) => (b += c)); q.on('end', () => {
  const j = b ? JSON.parse(b) : {}, u = new URL(q.url, 'http://x'), send = (o, s = 200) => { r.writeHead(s, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
  if (u.pathname === '/new.json') return send(box.list);
  if (q.headers.authorization !== 'Bearer test-only') return send({ name: 'no key' }, 401);
  if (u.pathname === '/emails') { box.mails.push(j); return send({ id: '1' }); }
  if (u.pathname === '/broadcasts') { box.broadcasts.push(j); return send({ id: 'b' }); }
  if (u.pathname === '/contacts' && q.method === 'POST') { box.contacts.set(j.email, { id: j.email, email: j.email, unsubscribed: j.unsubscribed, seg: j.segments[0].id }); return send({ id: j.email }); }
  if (u.pathname.startsWith('/contacts/') && q.method === 'DELETE') { const e = decodeURIComponent(u.pathname.slice(10)); return box.contacts.delete(e) ? send({}) : send({ name: 'not_found' }, 404); }
  const m = u.pathname.match(/^\/segments\/([\w-]+)\/contacts$/); if (m) return send({ has_more: false, data: [...box.contacts.values()].filter((c) => c.seg === m[1]) });
  send({}, 404); }); }).listen(9911, '0.0.0.0');
export async function hit(path, { method = 'POST', body, token, headers = {}, raw } = {}) {
  const r = await fetch(API + path, { method, headers: { apikey: KEY, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  const t = await r.text(); let j = t; try { j = JSON.parse(t); } catch {} return { s: r.status, j, ok: r.ok, m: j?.message ?? j?.msg ?? j?.error_code ?? j?.error ?? '' };
}
export const rpc = (fn, body = {}, token) => hit(`/rest/v1/rpc/${fn}`, { body, token });
export const get = (q, token) => hit(`/rest/v1/${q}`, { method: 'GET', token });
export function proof(email, bits = 18, t = Date.now()) { for (let n = 0; ; n++) { const h = createHash('sha256').update(`${email}:${t}:${n}`).digest(); if (h.readUInt32BE(0) >>> (32 - bits) === 0) return { t: String(t), n: String(n) }; } }
export const wait = async (f, ms = 12000) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return null; await new Promise((r) => setTimeout(r, 120)); } };
export const PASS = 'Correct-horse-42';
export const signup = (email, meta = {}, password = PASS) => hit('/auth/v1/signup', { body: { email, password, data: { lang: 'en', pow: proof(email), ...meta } } });
export const codeFor = async (email) => (await wait(() => { const m = box.mails.filter((x) => x.to[0] === email).at(-1); return m?.text.match(/\n(\d{8})\n/)?.[1]; }));
export async function join(name, { mail = false, lang = 'en', full = false } = {}) {
  const email = `${name}@example.org`, a = await signup(email); if (!a.ok) throw new Error('signup ' + a.m);
  const v = await hit('/auth/v1/verify', { body: { type: 'signup', email, token: await codeFor(email) } }); if (!v.ok) throw new Error('verify ' + v.m);
  const token = v.j.access_token, id = v.j.user.id, r = await rpc('join_community', { p_handle: name, p_name: `Test ${name}`, p_adult: true, p_terms: '2026-12', p_mail: mail, p_lang: lang }, token); if (!r.ok) throw new Error('join ' + r.m);
  if (full) sql(`update public.profiles set approved = 5, created_at = now() - interval '10 days' where id = '${id}'`);
  return { name, email, id, token, refresh: v.j.refresh_token };
}
export function totp(secret, at = Date.now()) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; for (const c of secret.replace(/=+$/, '')) bits += A.indexOf(c).toString(2).padStart(5, '0'); const k = Buffer.from(bits.match(/.{8}/g).map((x) => parseInt(x, 2))), m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(Math.floor(at / 30000))); const h = createHmac('sha1', k).update(m).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); }
export async function moderator(name) {
  const u = await join(name, { full: true }); sql(`update public.profiles set role = 'mod' where id = '${u.id}'`);
  const f = await hit('/auth/v1/factors', { token: u.token, body: { factor_type: 'totp', friendly_name: 'phone' } }), c = await hit(`/auth/v1/factors/${f.j.id}/challenge`, { token: u.token, body: {} }), v = await hit(`/auth/v1/factors/${f.j.id}/verify`, { token: u.token, body: { challenge_id: c.j.id, code: totp(f.j.totp.secret) } });
  return { ...u, weak: u.token, token: v.j.access_token };
}
let good = 0; const wrong = [];
export const ok = (name, x, info = '') => { if (x) good++; else { wrong.push(name); console.log('FAILED', name, typeof info === 'string' ? info : JSON.stringify(info).slice(0, 300)); } };
export const no = (name, r, code) => ok(name, !r.ok && (!code || r.m === code), r);
export const end = () => { console.log(`${good} passed, ${wrong.length} failed`); post.close(); post.closeAllConnections(); process.exitCode = wrong.length ? 1 : 0; };
export const setup = () => { sql(`truncate app.hits, app.signups, app.mails, app.sent; delete from auth.users; delete from public.photos; update app.settings set signups = true, writing = true, uploads = true, review = 'new', autohide = true, mailing = false, blocked_words = '{}', ip_day = 500, mails_day = 500, functions_url = 'http://kong:8000/functions/v1'`); };
export const age = (u, days = 10) => sql(`update public.profiles set created_at = now() - interval '${days} days' where id = '${u.id}'`);
export const rand = () => randomBytes(3).toString('hex');
