// The page's side of the community service (Supabase). It holds no secret: what a visitor or a member may do is decided by the server rules in backend/community.
import { community } from './config.js';
import { reader, onAsk } from './tr.js';
import { pollsOf } from '../scripts/poll.js';
const { url, key } = community, K = 'aflaak-session', G = 'aflaak-google';
const fail = (m) => { throw new Error(m); };
let s = null; try { s = JSON.parse(localStorage.getItem(K)); } catch {}
const keep = (v) => { s = v && { a: v.access_token, r: v.refresh_token, x: Date.now() + v.expires_in * 1000 }; try { if (s) localStorage.setItem(K, JSON.stringify(s)); else { localStorage.removeItem(K); localStorage.removeItem('aflaak-me'); } } catch {} };
// What this browser asked Google, kept until the answer comes. It is kept for the whole browser and not for one tab: a phone can bring the answer back in another window.
const asked = { all() { try { const m = JSON.parse(localStorage.getItem(G)) ?? {}; return Object.fromEntries(Object.entries(m).filter(([, o]) => Date.now() - o.at < 1800000).slice(-5)); } catch { return {}; } }, put(m) { if (Object.keys(m).length) localStorage.setItem(G, JSON.stringify(m)); else localStorage.removeItem(G); }, take(k) { const m = this.all(), o = Object.hasOwn(m, k) ? m[k] : null; if (o) { delete m[k]; this.put(m); } return o; } };
addEventListener('storage', (e) => { if (e.key === K) { try { s = JSON.parse(e.newValue); } catch { s = null; } } });
const CODES = { invalid_credentials: 'bad_login', otp_expired: 'bad_code', weak_password: 'weak', same_password: 'same_password', over_email_send_rate_limit: 'wait', over_request_rate_limit: 'wait', email_address_invalid: 'bad_email', validation_failed: 'bad_email', signup_disabled: 'signups_closed', mfa_verification_failed: 'bad_code', user_already_exists: 'already', email_exists: 'already' };
async function call(path, { method = 'POST', body, raw, headers = {}, open = false } = {}) {
  const t = open ? null : await token(); let r;
  try { r = await fetch(url + path, { method, headers: { apikey: key, ...(t ? { Authorization: `Bearer ${t}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined), credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { fail('offline'); }
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch {}
  if (r.ok) return j;
  if (r.status === 401 && t && !path.startsWith('/auth')) { keep(null); fail('sign_in'); }
  if (r.status === 401 && path.startsWith('/rest')) fail('sign_in');
  const m = CODES[j?.error_code] ?? (/^[a-z_]{2,20}$/.test(j?.message ?? '') ? j.message : /^[a-z_]{2,20}$/.test(j?.msg ?? '') ? j.msg : /^[a-z_]{2,20}$/.test(j?.error ?? '') ? j.error : r.status === 429 ? 'wait' : 'try_again'); fail(m);
}
// Only one tab renews the session at a time; the others wait and take the new one.
async function token() {
  if (!s) return null; if (s.x - Date.now() > 60000) return s.a;
  const renew = async () => { try { s = JSON.parse(localStorage.getItem(K)) ?? null; } catch {} if (!s) return null; if (s.x - Date.now() > 60000) return s.a; let r; try { r = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.r }) }); } catch { return s.a; } if (r.status >= 500) return s.a; keep(r.ok ? await r.json() : null); return s?.a ?? null; };
  return navigator.locks ? navigator.locks.request('aflaak-renew', renew) : renew();
}
const rpc = (f, body = {}, q = '') => call(`/rest/v1/rpc/${f}${q}`, { body }), get = (q) => call(`/rest/v1/${q}`, { method: 'GET' });
const little = (p) => p.replace(/\.jpg$/, '-s.jpg'); // the small copy for lists lies beside the picture
const pub = (p) => `${url}/storage/v1/object/public/photos/${p.path}`;
const PERSON = 'id,handle,name,role,avatar:photos!profiles_avatar_fkey(path,stored,want)', POST = `id,kind,topic,title,body,lang,status,pinned,locked,likes,replies,created_at,edited_at,quote,best,idea,film,author:profiles(${PERSON}),photos!photos_post_id_fkey(id,path,w,h,place,stored,want,small,alt,credit),size`; // size: the length of a whole article, empty for everything else
const person = (p) => p && { ...p, photo: p.avatar?.stored === 'photos' ? pub(p.avatar) : null };
const signed = async (paths) => { if (!paths.length) return {}; const r = await call('/storage/v1/object/sign/held', { body: { expiresIn: 1800, paths } }).catch(() => []); return Object.fromEntries((r ?? []).filter((x) => x.signedURL).map((x) => [x.path, `${url}/storage/v1${x.signedURL}`])); };
async function photos(list) { const wait = await signed(list.filter((f) => f.stored === 'held').map((f) => f.path)); for (const f of list) { f.src = f.stored === 'photos' ? pub(f) : wait[f.path]; f.thumb = f.small && f.stored === 'photos' ? pub({ path: little(f.path) }) : f.src; } return list; }
// Translations into the reader's language. They are an extra: if they don't come, the originals show.
const spoken = (l, what, ids, long) => get(`translations?select=id:${what}_id,src,title,body${long ? ',article' : ''}&lang=eq.${enc(l)}&${what}_id=in.(${ids.join()})`).catch(() => []);
const tell = (r, x, l) => { if (x.src === l) r.same = true; else r.tr = { lang: l, src: x.src, text: { title: x.title, body: x.body }, ...(x.article ? { article: { article: x.article } } : {}) }; };
async function speak(rows, what) {
  const l = reader(), ids = rows.filter((r) => r.status === 'live').map((r) => +r.id); if (!ids.length) return;
  const said = new Map((await spoken(l, what, ids, rows.some((r) => r.article))).map((x) => [x.id, x]));
  for (const r of rows) { const x = said.get(r.id); if (x) tell(r, x, l); r.ask = r.status === 'live' && l !== 'ka' && /* the model is not good enough at Georgian yet */ !r.same && !(r.author?.role === 'mod' && (r.lang ?? 'en') === l) && what; }
}
// A text that has no translation yet: the page names it, the server decides (its limits are in the database), and the page looks a few times whether the answer has come.
let wishes = [], soon = 0; const pause = (ms) => new Promise((f) => setTimeout(f, ms));
async function wish() {
  const l = reader(), all = wishes.splice(0, 30); soon = wishes.length ? setTimeout(wish, 300) : 0; const of = (what) => all.filter((w) => w.row.ask === what).map((w) => +w.row.id);
  const r = await rpc('translate', { p_lang: l, p_posts: [...new Set(of('post'))], p_comments: [...new Set(of('comment'))] }).catch(() => null); if (!r) return;
  let wait = all.filter((w) => (w.row.ask === 'post' ? r.posts : r.comments).includes(w.row.id));
  for (const ms of [2500, 2500, 4000, 6000, 9000, 14000, 20000]) {
    if (!wait.length) return; await pause(ms);
    for (const what of ['post', 'comment']) { const mine = wait.filter((w) => w.row.ask === what); if (!mine.length) continue; for (const x of await spoken(l, what, [...new Set(mine.map((w) => +w.row.id))])) for (const w of mine) if (w.row.id === x.id) { tell(w.row, x, l); w.done(); wait = wait.filter((y) => y !== w); } }
  }
}
// The long text of an article follows when its title and introduction are there.
async function wishLong(row, done) {
  for (let i = 0; !row.tr && !row.same && i < 60; i++) await pause(1000); if (!row.tr || row.tr.article) return done(); const l = row.tr.lang, r = await rpc('translate', { p_lang: l, p_article: +row.id }).catch(() => null); if (!r?.article) return;
  for (const ms of [6000, 6000, 8000, 10000, 15000, 25000, 40000]) { await pause(ms); const [x] = await spoken(l, 'post', [+row.id], true); if (x?.article) { tell(row, x, l); return done(); } }
}
onAsk((row, part, done) => { if (part === 'article') return wishLong(row, done); wishes.push({ row, done }); soon ||= setTimeout(wish, 300); });
// The posts that other posts quote. One that is gone, hidden or blocked does not come, and the page says so.
async function quoted(rows) {
  const ids = [...new Set(rows.map((r) => r.quote).filter(Boolean))]; if (!ids.length) return;
  const qs = await get(`posts?select=id,title,body,status,author:profiles(handle,name)&status=eq.live&id=in.(${ids.join()})`).catch(() => []); await speak(qs, 'post'); for (const r of rows) if (r.quote) r.quoted = qs.find((q) => q.id === r.quote) ?? null;
}
async function dress(rows, what) {
  const ids = rows.filter((r) => r.status === 'live').map((r) => +r.id), num = what === 'post' && ids.length ? get(`views?select=post_id,n&post_id=in.(${ids.join()})`).catch(() => []) : [], more = [speak(rows, what), what === 'post' && quoted(rows), what === 'post' && pollsOf(ids, reader()).then((ps) => { for (const r of rows) r.poll = ps.find((p) => p.post_id === r.id); }).catch(() => {})];
  if (s && rows.length) { const col = what === 'post' ? 'post_id' : 'comment_id', mine = new Set((await get(`likes?select=${col}&${col}=in.(${rows.map((r) => +r.id).join()})`)).map((x) => x[col])); for (const r of rows) r.liked = mine.has(r.id);
    if (what === 'post') { const kept = new Set((await get(`saves?select=post_id&post_id=in.(${rows.map((r) => +r.id).join()})`).catch(() => [])).map((x) => x.post_id)); for (const r of rows) r.saved = kept.has(r.id); }
    else { const off = new Set((await get('mutes?select=muted').catch(() => [])).map((x) => x.muted)); for (const r of rows) r.muted = off.has(r.author?.id); } }
  const seen = new Map((await num).map((x) => [x.post_id, x.n])); if (what === 'post') for (const r of rows) r.views = seen.get(r.id) ?? 0;
  await Promise.all(more);
  for (const r of rows) r.author = person(r.author);
  if (what === 'post') { for (const r of rows) r.photos = r.photos.filter((f) => f.want !== 'gone').sort((a, b) => a.place - b.place); await photos(rows.flatMap((r) => r.photos)); }
  return rows;
}
// A small piece of work that shows the server a person's browser is here (backend: app.before_signup).
async function proof(email, bits) { const { sha256 } = await import('./sha256.js'), t = String(Date.now()); for (let n = 0; ; n++) { if (n % 20000 === 0) await new Promise((r) => setTimeout(r)); const w = sha256(`${email}:${t}:${n}`); if (w >>> (32 - bits) === 0) return { t, n: String(n) }; } }
const claims = () => { try { return JSON.parse(atob(s.a.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; } };
const enc = encodeURIComponent;
export const api = {
  demo: false, signedIn: () => !!s, state: () => call('/rest/v1/rpc/open_state', { body: {}, open: true }),
  async me() { if (!s) return null; const m = await rpc('whoami'); if (!m) return null; if (m.profile?.avatar) { const [f] = await photos(await get(`photos?select=path,stored&id=eq.${m.profile.avatar}`)); m.profile.photo = f?.src; } m.strong = claims().aal === 'aal2'; return m; },
  handleFree: (h) => rpc('handle_free', { h }),
  async signUp({ email, password, lang }) { email = email.trim().toLowerCase(); const o = await this.state(); if (!o.signups) fail('signups_closed'); await call('/auth/v1/signup', { open: true, body: { email, password, data: { lang, pow: await proof(email, o.pow) } } }); },
  resend: (email) => call('/auth/v1/resend', { open: true, body: { type: 'signup', email: email.trim().toLowerCase() } }),
  async confirm(email, code, type = 'signup') { keep(await call('/auth/v1/verify', { open: true, body: { type, email: email.trim().toLowerCase(), token: code } })); },
  async signIn(email, password) { keep(await call('/auth/v1/token?grant_type=password', { open: true, body: { email: email.trim().toLowerCase(), password } })); },
  // Google: the visitor goes to Google's own page and comes back to /community/ with an answer signed by Google. No script of Google runs on this site and only the address is asked for.
  // `state` and `nonce` tie the answer to this very visit, so an answer made for someone else, or used before, is refused.
  google: !!community.google,
  async googleGo(o) {
    const rnd = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join(''), nonce = rnd(), state = `${o.lang}.${rnd()}`, hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)))].map((b) => b.toString(16).padStart(2, '0')).join('');
    asked.put({ ...asked.all(), [state]: { ...o, nonce, at: Date.now() } });
    location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: community.google, redirect_uri: `${location.origin}/community/`, response_type: 'id_token', scope: 'openid email', nonce: hash, state, prompt: 'select_account', hl: { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' }[o.lang] ?? o.lang })}`);
    await new Promise((r) => setTimeout(r, 6000));
  },
  async googleBack() {
    if (!/^#(?!\/).*(id_token|error)=/.test(location.hash)) return null;
    const p = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', location.pathname + '#/'); const o = asked.take(p.get('state') ?? '');
    // Not asked from this browser, or answered already: the answer is thrown away unread. Whoever is signed in stays signed in.
    if (!o) return { lang: reader(), ...(s ? {} : { error: 'google_lost' }) };
    if (!p.get('id_token')) return { ...o, error: p.get('error') === 'access_denied' ? 'google_no' : 'google' };
    try { keep(await call('/auth/v1/token?grant_type=id_token', { open: true, body: { provider: 'google', id_token: p.get('id_token'), nonce: o.nonce } })); return o; } catch (x) { return { ...o, error: ['signups_closed', 'too_many', 'offline'].includes(x.message) ? x.message : 'google' }; }
  },
  viaGoogle: () => (claims().app_metadata?.providers ?? []).includes('google'), fresh: () => (claims().amr ?? []).some((a) => ['password', 'oauth'].includes(a.method) && Date.now() / 1000 - a.timestamp < 540),
  async signOut() { await call('/auth/v1/logout?scope=local', { body: {} }).catch(() => {}); keep(null); },
  forgot: (email) => call('/auth/v1/recover', { open: true, body: { email: email.trim().toLowerCase() } }),
  newPassword: (password) => call('/auth/v1/user', { method: 'PUT', body: { password } }),
  join: (o) => rpc('join_community', { p_handle: o.handle, p_name: o.name, p_adult: o.adult, p_terms: o.terms, p_mail: o.mail, p_lang: o.lang }),
  feed: async (o) => dress(await rpc('feed', { p_tab: o.tab ?? 'new', p_topic: o.topic ?? null, p_kind: o.kind ?? null, p_author: o.author ?? null, p_words: o.words ?? null, p_skip: o.skip ?? 0 }, `?select=${POST}`), 'post'),
  post: async (id) => (await dress(await get(`posts?select=${POST},article,sources&id=eq.${+id}`), 'post'))[0],
  comments: async (o) => dress(await get(`comments?select=id,parent,body,status,likes,created_at,edited_at,author:profiles(${PERSON})&${o.post ? `post_id=eq.${+o.post}` : `page=eq.${enc(o.page)}`}&order=created_at.asc&limit=100&offset=${o.skip ?? 0}`), 'comment'),
  addPost: async (o) => { const r = await rpc('add_post', { p_kind: o.kind, p_topic: o.topic, p_title: o.title, p_body: o.body, p_photos: o.photos, p_lang: o.lang, ...(o.quote ? { p_quote: o.quote } : {}) }); if (o.photos.length) await call('/functions/v1/photo', { body: {} }).catch(() => {}); return r; },
  editPost: (id, title, body) => rpc('edit_post', { p_id: id, p_title: title, p_body: body }), delPost: async (id) => { await rpc('delete_post', { p_id: id }); call('/functions/v1/photo', { body: {} }).catch(() => {}); },
  addComment: (o) => rpc('add_comment', { p_post: o.post ?? null, p_page: o.page ?? null, p_parent: o.parent ?? null, p_body: o.body }), delComment: (id) => rpc('delete_comment', { p_id: id }),
  addArticle: async (o) => { const r = await rpc('add_article', { p_topic: o.topic, p_title: o.title, p_intro: o.intro, p_article: o.body, p_sources: o.sources, p_photos: o.photos, p_lang: o.lang }); if (o.photos.length) await call('/functions/v1/photo', { body: {} }).catch(() => {}); return r; }, editArticle: (id, o) => rpc('edit_article', { p_id: id, p_title: o.title, p_intro: o.intro, p_article: o.body, p_sources: o.sources }),
  addIdea: (o) => rpc('add_idea', { p_topic: o.topic, p_title: o.title, p_body: o.body, p_lang: o.lang }), closeIdeas: (title) => rpc('close_ideas', { p_title: title }),
  vote: (body) => rpc('vote', body), save: (id, on) => rpc('set_save', { p_post: id, p_on: on }), best: (post, comment) => rpc('set_best', { p_post: post, p_comment: comment }), topics: async () => (s ? (await get('topics?select=topic')).map((x) => x.topic) : []), topic: (k, on) => rpc('set_topic', { p_topic: k, p_on: on }),
  record: (token) => rpc('record', { p_token: token }), myRecord: () => rpc('my_record'), setRecord: (o) => rpc('set_record', { p_on: o.on, p_parts: o.parts, p_picks: o.picks, p_new: !!o.fresh }),
  mute: (id, on) => rpc('set_mute', { p_who: id, p_on: on }), quiet: (kinds) => rpc('set_quiet', { p_kinds: kinds }), mutes: async () => (await get('mutes?select=who:profiles!mutes_muted_fkey(id,handle,name)&limit=100')).map((b) => b.who).filter(Boolean),
  like: (o, on) => rpc('set_like', { p_post: o.post ?? null, p_comment: o.comment ?? null, p_on: on }), follow: (id, on) => rpc('set_follow', { p_who: id, p_on: on }), block: (id, on) => rpc('set_block', { p_who: id, p_on: on }),
  report: (o) => rpc('report', { p_post: o.post ?? null, p_comment: o.comment ?? null, p_profile: o.member ?? null, p_reason: o.reason, p_note: o.note }),
  async member(handle) { const [p] = await get(`profiles?select=${PERSON},bio,followers,following,posts,created_at&handle=eq.${enc(handle.toLowerCase())}`); if (!p) return null; if (s) [p.followed, p.blocked, p.muted] = (await Promise.all([get(`follows?select=followed&followed=eq.${p.id}`), get(`blocks?select=blocked&blocked=eq.${p.id}`), get(`mutes?select=muted&muted=eq.${p.id}`)])).map((x) => x.length > 0); return person(p); },
  notices: async () => (await get(`notices?select=id,kind,post_id,comment_id,note,seen,created_at,comment:comments(page),actor:profiles!notices_actor_fkey(${PERSON})&order=created_at.desc&limit=60`)).map((n) => ({ ...n, actor: person(n.actor) })), readNotices: () => rpc('read_notices'),
  blocks: async () => (await get('blocks?select=who:profiles!blocks_blocked_fkey(id,handle,name)&limit=100')).map((b) => b.who).filter(Boolean),
  saveProfile: (name, bio) => rpc('save_profile', { p_name: name, p_bio: bio }), setMail: (on, lang) => rpc('set_mail', { p_on: on, p_lang: lang }),
  async upload(blob, kind, small) { const r = await call('/functions/v1/photo', { raw: blob, headers: { 'Content-Type': 'image/jpeg', 'X-Kind': kind } }); if (small) await call('/functions/v1/photo', { raw: small, headers: { 'Content-Type': 'image/jpeg', 'X-Small-Of': r.id } }).catch(() => {}); return r; }, // without its small copy a picture still works
  pushKey: () => rpc('push_key'), setPush: (endpoint, key, auth, lang) => rpc('set_push', { p_endpoint: endpoint, p_key: key, p_auth: auth, p_lang: lang }), dropPush: (endpoint) => rpc('drop_push', { p_endpoint: endpoint }),
  photoWords: (id, alt, credit) => rpc('photo_words', { p_id: id, p_alt: alt, p_credit: credit }), editComment: (id, body) => rpc('edit_comment', { p_id: id, p_body: body }),
  setAvatar: async (id) => { const r = await rpc('set_avatar', { p_photo: id }); await call('/functions/v1/photo', { body: {} }).catch(() => {}); return r; },
  data: () => rpc('my_data'), async erase(password) { if (password || !this.fresh()) { const { email } = claims(); await this.signIn(email, password); } await call('/functions/v1/account', { body: {} }); keep(null); },
  steps: async () => ((await call('/auth/v1/user', { method: 'GET' })).factors ?? []).filter((f) => f.status === 'verified'),
  async stepStart() { for (const f of (await call('/auth/v1/user', { method: 'GET' })).factors ?? []) if (f.status !== 'verified') await call(`/auth/v1/factors/${f.id}`, { method: 'DELETE' }); const f = await call('/auth/v1/factors', { body: { factor_type: 'totp', friendly_name: 'app', issuer: 'AFLAAK' } }); return { id: f.id, qr: f.totp.qr_code.startsWith('data:') ? f.totp.qr_code : `data:image/svg+xml;utf8,${enc(f.totp.qr_code)}`, secret: f.totp.secret }; },
  async stepCheck(id, code) { const c = await call(`/auth/v1/factors/${id}/challenge`, { body: {} }); keep(await call(`/auth/v1/factors/${id}/verify`, { body: { challenge_id: c.id, code } })); },
  async queue() { const q = await rpc('mod_queue'), all = [...q.posts.flatMap((p) => p.photos), ...q.avatars]; await photos(all); return q; },
  async recent(skip = 0) { const l = await rpc('mod_recent', { p_skip: skip }); await photos(l.flatMap((x) => x.photos)); return l; },
  act: async (what, kind, id, reason = '') => { await rpc('mod_act', { p_what: what, p_kind: kind, p_id: String(id), p_reason: reason }); }, modSettings: (o) => rpc('mod_settings', { p_signups: o.signups, p_writing: o.writing, p_uploads: o.uploads, p_review: o.review, p_autohide: o.autohide, p_mailing: o.mailing, p_words: o.words }),
};
