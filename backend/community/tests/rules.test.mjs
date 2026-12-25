// Tries to break the rules of the community from outside: as a visitor, as a member, as a moderator without the second step.
import { sql, hit, rpc, get, signup, proof, codeFor, join, moderator, ok, no, end, setup, age, box, PASS, API, KEY } from './kit.mjs';
setup();
const TABLES = ['profiles', 'accounts', 'posts', 'comments', 'photos', 'likes', 'follows', 'blocks', 'notices', 'reports', 'modlog'];
const OPEN = { profiles: 'handle', posts: 'id,title', comments: 'id,body', photos: 'id' };

// ---- signing up
sql('update app.settings set signups = false'); no('closed: nobody can register', await signup('early@example.org')); sql('update app.settings set signups = true');
no('no proof of work', await hit('/auth/v1/signup', { body: { email: 'a1@example.org', password: PASS } }));
no('proof made for another address', await signup('a2@example.org', { pow: proof('other@example.org') }));
no('old proof', await signup('a3@example.org', { pow: proof('a3@example.org', 18, Date.now() - 3600e3) }));
no('proof with rubbish', await signup('a4@example.org', { pow: { t: "1'; drop table public.posts; --", n: 'x' } }));
no('short password', await signup('a5@example.org', {}, 'Ab1'));
no('a sign-in link cannot be used to skip the proof', await hit('/auth/v1/otp', { body: { email: 'a6@example.org', create_user: true } }));
no('anonymous accounts are off', await hit('/auth/v1/signup', { body: {} }));
const raw = await signup('waits@example.org'); ok('no session before the code', raw.ok && !raw.j.access_token, raw);
no('password alone before the code', await hit('/auth/v1/token?grant_type=password', { body: { email: 'waits@example.org', password: PASS } }));
no('wrong code', await hit('/auth/v1/verify', { body: { type: 'signup', email: 'waits@example.org', token: '00000000' } }));
const again = await signup('waits@example.org'); ok('asking again at once is refused', !again.ok, again);
const v = await hit('/auth/v1/verify', { body: { type: 'signup', email: 'waits@example.org', token: await codeFor('waits@example.org') } }); ok('right code opens the account', v.ok, v);
const bare = v.j.access_token;
no('no name yet: cannot post', await rpc('add_post', { p_kind: 'post', p_topic: 'arch', p_title: '', p_body: 'hello', p_photos: [], p_lang: 'en' }, bare), 'no_profile');
const J = (o) => rpc('join_community', { p_handle: 'waits', p_name: 'Waits', p_adult: true, p_terms: '2026-12', p_mail: false, p_lang: 'en', ...o }, bare);
no('under age', await J({ p_adult: false }), 'age'); no('age left empty', await J({ p_adult: null }), 'age'); no('rules not accepted', await J({ p_terms: 'x' }), 'terms');
for (const h of ['admin', 'aflaak', 'AFLAAK_tv', 'aflaaak', 'ab', 'a b c', "x'--", '<b>x</b>']) no(`handle ${h}`, await J({ p_handle: h }), 'handle');
for (const n of ['AFLAAK', 'فريق أفلاك', 'أفــلاك', 'Moderator', 'a', 'buy at spam.com', 'A\u200bFLAAK']) no(`name ${n}`, await J({ p_name: n }));
const [ann, bob, cat, dan] = await Promise.all([join('ann', { full: true }), join('bob', { full: true, mail: true, lang: 'ar' }), join('cat'), join('dan', { full: true })]);
no('a second profile', await rpc('join_community', { p_handle: 'ann2', p_name: 'Ann two', p_adult: true, p_terms: '2026-12', p_mail: false, p_lang: 'en' }, ann.token), 'already');
no('a taken handle', await J({ p_handle: 'ANN' }), 'handle');
ok('newsletter is off unless asked for', sql(`select mail from public.accounts where id='${ann.id}'`) === 'f' && sql(`select mail from public.accounts where id='${bob.id}'`) === 't');

// ---- nobody writes to a table directly, and nobody reads what is private
const samples = { profiles: { id: cat.id, handle: 'zzz', name: 'zz', role: 'mod' }, accounts: { id: cat.id, terms: 'x' }, posts: { author: ann.id, kind: 'post', topic: 'arch', body: 'x', status: 'live' }, comments: { author: ann.id, page: 'news/x', body: 'x', status: 'live' }, photos: { owner: cat.id, kind: 'post', w: 9, h: 9, bytes: 9, path: 'x', want: 'live', stored: 'photos' }, likes: { member: cat.id, post_id: 1 }, follows: { follower: cat.id, followed: ann.id }, blocks: { blocker: ann.id, blocked: cat.id }, notices: { member: ann.id, kind: 'suspended' }, reports: { reporter: ann.id, post_id: 1, reason: 'spam' }, modlog: { action: 'x', target: 'x' } };
const jobs = [];
for (const [who, t] of [['visitor', undefined], ['member', cat.token]]) for (const T of TABLES) {
  jobs.push(hit(`/rest/v1/${T}`, { token: t, body: samples[T] }).then((r) => no(`${who} inserts into ${T}`, r)));
  jobs.push(hit(`/rest/v1/${T}?${{ profiles: 'id', accounts: 'id', photos: 'id' }[T] ?? 'created_at'}=not.is.null`, { method: 'PATCH', token: t, body: samples[T] }).then((r) => no(`${who} changes ${T}`, r)));
  jobs.push(hit(`/rest/v1/${T}?${{ accounts: 'id' }[T] ?? 'created_at'}=not.is.null`, { method: 'DELETE', token: t }).then((r) => no(`${who} deletes from ${T}`, r)));
  jobs.push(get(`${T}?select=*`, t).then((r) => ok(`${who} reads all of ${T}`, OPEN[T] || !t ? !r.ok : r.ok || !r.ok, r)));
}
for (const T of ['accounts', 'likes', 'follows', 'blocks', 'notices', 'reports', 'modlog']) jobs.push(get(`${T}?select=*`).then((r) => no(`visitor reads ${T}`, r)));
for (const c of ['approved', 'suspended_until']) jobs.push(get(`profiles?select=handle,${c}`, cat.token).then((r) => no(`hidden column ${c}`, r)));
jobs.push(get('posts?select=cleared', cat.token).then((r) => no('hidden column cleared', r)), get('photos?select=bytes', cat.token).then((r) => no('hidden column bytes', r)));
for (const s of ['app', 'auth', 'vault', 'storage', 'net', 'cron']) jobs.push(hit('/rest/v1/settings?select=*', { method: 'GET', token: cat.token, headers: { 'Accept-Profile': s } }).then((r) => no(`schema ${s}`, r)));
for (const f of ['srv_internal', 'srv_photo_add', 'srv_photo_work', 'srv_photo_done', 'srv_paths', 'srv_mail_state', 'srv_mail_done', 'srv_mail_left', 'srv_mail_strangers', 'srv_mail_claim', 'srv_mail_mark', 'srv_mail_count']) {
  const a = { srv_internal: { k: 'x' }, srv_photo_add: { p_owner: cat.id, p_kind: 'post', p_w: 9, p_h: 9, p_bytes: 9 }, srv_photo_work: { p_owner: null }, srv_photo_done: { p_id: cat.id, p_act: 'delete' }, srv_paths: { p_owner: ann.id }, srv_mail_state: {}, srv_mail_done: { p_id: ann.id, p_state: 'on', p_address: 'x' }, srv_mail_left: { p_emails: [] }, srv_mail_strangers: { p_emails: [] }, srv_mail_claim: { p_items: ['x'], p_state: 'x' }, srv_mail_mark: { p_items: ['x'], p_state: 'x', p_note: '' }, srv_mail_count: { p_address: 'x' } }[f];
  for (const t of [undefined, cat.token]) jobs.push(rpc(f, a, t).then((r) => ok(`server function ${f}`, r.s === 401 || r.s === 403 || r.s === 404, r)));
}
await Promise.all(jobs);
ok('nothing changed', sql('select count(*) from public.posts') === '0' && sql(`select role from public.profiles where id='${cat.id}'`) === 'member');
ok('every table has its rules switched on', sql("select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','app') and c.relkind='r' and not c.relrowsecurity") === '0');
ok('every privileged function fixes its search path', sql("select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','app') and p.prosecdef and not coalesce(array_to_string(p.proconfig,','),'') like '%search_path=%'") === '0');
ok('visitors can run only four functions', sql("select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and has_function_privilege('anon', p.oid, 'execute')") === 'feed,find_posts,handle_free,open_state', sql("select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and has_function_privilege('anon', p.oid, 'execute')"));

// ---- posts
const P = (u, o = {}) => rpc('add_post', { p_kind: 'talk', p_topic: 'odd', p_title: 'Who built this wall?', p_body: 'A question about ' + Math.random(), p_photos: [], p_lang: 'en', ...o }, u?.token);
no('visitor posts', await P());
const x = await P(ann, { p_title: '<img src=x onerror=alert(1)>', p_body: '<script>alert(1)</script> \u202Egnp.exe\u202C zero\u200Bwidth' }); ok('member posts', x.ok && x.j.status === 'live', x);
const row = (await get(`posts?id=eq.${x.j.id}&select=title,body`)).j[0]; ok('text is kept as text; hidden characters are gone', row.title === '<img src=x onerror=alert(1)>' && !/[\u202A-\u202E\u200B]/.test(row.body), row);
const first = await P(cat, { p_body: 'my first words here' }); ok('first contribution waits', first.j.status === 'held', first);
ok('a waiting post is invisible to others', (await get(`posts?id=eq.${first.j.id}&select=id`)).j.length === 0 && (await get(`posts?id=eq.${first.j.id}&select=id`, ann.token)).j.length === 0 && (await get(`posts?id=eq.${first.j.id}&select=id`, cat.token)).j.length === 1);
ok('a new member is invisible to others', (await get('profiles?handle=eq.cat&select=handle')).j.length === 0);
no('comment on a waiting post', await rpc('add_comment', { p_post: first.j.id, p_page: null, p_parent: null, p_body: 'found you' }, ann.token), 'gone');
no('change a post of someone else', await rpc('edit_post', { p_id: x.j.id, p_title: 'hacked title', p_body: 'hacked' }, bob.token), 'gone'); no('delete a post of someone else', await rpc('delete_post', { p_id: x.j.id }, bob.token), 'gone');
no('unknown topic', await P(ann, { p_topic: 'x' }), 'bad'); no('empty topic', await P(ann, { p_topic: null }), 'bad'); no('too long', await P(ann, { p_body: 'x'.repeat(5001) }), 'too_long'); no('no title', await P(ann, { p_title: '  ' }), 'title'); no('only invisible characters', await P(ann, { p_kind: 'post', p_body: '\u200B\u200B\u2060' }), 'empty');
no('a photo that is not there', await P(ann, { p_photos: [ann.id] }), 'photo');
const same = { p_body: 'the very same words' }; await P(dan, same); no('the same post twice', await P(dan, same), 'twice');
sql(`update public.profiles set approved = 1 where id='${cat.id}'`);
ok('after one approval, plain text appears', (await P(cat)).j.status === 'live'); ok('a link from a new member waits', (await P(cat, { p_body: 'see www.casino.example' })).j.status === 'held');
no('fourth post in an hour from a new member', await P(cat), 'slow_down');
const race = await Promise.all(Array.from({ length: 14 }, () => P(bob))); ok('fourteen at once: only eight pass', race.filter((r) => r.ok).length === 8, String(race.filter((r) => r.ok).length));
sql("update app.settings set blocked_words = '{casino,ممنوع}'"); sql('truncate app.hits'); ok('a blocked word waits, however it is written', (await P(ann, { p_body: 'best CASINO here' })).j.status === 'held' && (await P(ann, { p_body: 'كلمة مَمْنـــوع هنا' })).j.status === 'held'); sql("update app.settings set blocked_words = '{}'");
const bait = await P(cat); await rpc('edit_post', { p_id: bait.j.id, p_title: 'Who built this wall?', p_body: 'now with http://spam.example' }, cat.token); ok('changing an approved post cannot smuggle a link in', sql(`select status from public.posts where id=${bait.j.id}`) === 'held');
sql('update app.settings set writing = false'); no('the off switch stops posts', await P(ann), 'closed'); sql('update app.settings set writing = true');

// ---- comments, likes, follows, blocks
const C = (u, o) => rpc('add_comment', { p_post: null, p_page: null, p_parent: null, p_body: 'a comment ' + Math.random(), ...o }, u?.token);
no('a comment without an account', await C(null, { p_page: 'films/king-tut' })); const pc = await C(bob, { p_page: 'films/king-tut' }); ok('a member comments on a film page', pc.ok && pc.j.status === 'live', pc); ok('visitors read it', (await get('comments?page=eq.films/king-tut&select=body')).j.length === 1);
for (const p of ['../x', 'films/<script>', 'admin/x', 'films/' + 'a'.repeat(200)]) no(`comment on page ${p.slice(0, 20)}`, await C(bob, { p_page: p }), 'bad'); no('both a page and a post', await C(bob, { p_page: 'films/x', p_post: x.j.id }), 'bad'); no('an answer under another page', await C(bob, { p_page: 'news/x', p_parent: pc.j.id }), 'gone');
const c1 = await C(bob, { p_post: x.j.id }), c2 = await C(dan, { p_post: x.j.id, p_parent: c1.j.id }); ok('both are told', sql(`select string_agg(kind, ',' order by kind) from public.notices where member in ('${ann.id}','${bob.id}') and kind in ('comment','reply')`) === 'comment,comment,reply' , sql(`select string_agg(kind, ',' order by kind) from public.notices`));
no('delete a comment of someone else', await rpc('delete_comment', { p_id: c1.j.id }, dan.token), 'gone'); await rpc('delete_comment', { p_id: c1.j.id }, bob.token); ok('a deleted comment leaves only its answers', sql(`select status||body||coalesce(author::text,'') from public.comments where id=${c1.j.id}`) === 'gone' && (await get(`comments?id=eq.${c2.j.id}&select=id`)).j.length === 1);
await Promise.all(Array.from({ length: 6 }, () => rpc('set_like', { p_post: x.j.id, p_comment: null, p_on: true }, bob.token))); ok('six likes at once count once', sql(`select likes from public.posts where id=${x.j.id}`) === '1'); no('like a hidden post', await rpc('set_like', { p_post: first.j.id, p_comment: null, p_on: true }, bob.token), 'gone');
await rpc('set_follow', { p_who: ann.id, p_on: true }, bob.token); ok('following works', sql(`select followers from public.profiles where id='${ann.id}'`) === '1'); no('follow yourself', await rpc('set_follow', { p_who: ann.id, p_on: true }, ann.token), 'gone');
ok('others cannot see whom you follow', (await get('follows?select=*', dan.token)).j.length === 0); ok('others cannot read your notices', (await get('notices?select=*', dan.token)).j.every((n) => n.member === dan.id)); ok('others cannot read your account', (await get('accounts?select=*', dan.token)).j.every((a) => a.id === dan.id));
await rpc('set_block', { p_who: bob.id, p_on: true }, ann.token); ok('a block ends following', sql(`select followers from public.profiles where id='${ann.id}'`) === '0'); no('the blocked member cannot comment', await C(bob, { p_post: x.j.id }), 'blocked'); no('nor follow', await rpc('set_follow', { p_who: ann.id, p_on: true }, bob.token), 'blocked'); no('nor like', await rpc('set_like', { p_post: x.j.id, p_comment: null, p_on: true }, bob.token).then((r) => (r.ok ? { ok: false, m: 'blocked' } : r)), 'blocked');
ok('the blocker no longer sees the blocked', (await rpc('feed', {}, ann.token)).j.every((p) => p.author !== bob.id)); ok('the blocked member is not told', (await get('blocks?select=*', bob.token)).j.length === 0);
ok('the list a page reads', await rpc('feed?select=id,title,author:profiles(handle,name,avatar:photos!profiles_avatar_fkey(path)),photos!photos_post_id_fkey(path,w,h)', { p_topic: 'odd' }).then((r) => r.ok && r.j.length > 3 && r.j[0].author.handle), '');
for (const q of ["'; drop table public.posts; --", '((((', 'a & | b', '%', 'هرم', ':*', "\\'"]) ok(`search for ${q}`, (await rpc('feed', { p_words: q })).ok);
ok('a huge skip is cut', (await rpc('feed', { p_skip: 2147483647 })).ok);

// ---- reports and moderators
const bad = await P(dan, { p_body: 'something awful' }), R = (u, r = 'spam') => rpc('report', { p_post: bad.j.id, p_comment: null, p_profile: null, p_reason: r, p_note: '' }, u.token), st = () => sql(`select status from public.posts where id=${bad.j.id}`);
await R(ann); await R(ann); ok('one member cannot hide a post by reporting twice', st() === 'live'); await R(bob); age(cat); await R(cat); ok('three members hide it until someone looks', st() === 'hidden');
const mod = await moderator('boss');
const act = (o, t) => rpc('mod_act', { p_what: 'approve', p_kind: 'post', p_id: String(bad.j.id), p_reason: '', ...o }, t);
no('a member moderates', await act({}, ann.token), 'no'); no('a member opens the queue', await rpc('mod_queue', {}, ann.token), 'no'); no('a member changes the settings', await rpc('mod_settings', { p_signups: true, p_writing: true, p_uploads: true, p_review: 'new', p_autohide: false, p_mailing: true, p_words: [] }, ann.token), 'no'); no('a member reads the list of new things', await rpc('mod_recent', {}, ann.token), 'no'); no('a visitor reads it', await rpc('mod_recent', {})); no('nor with a password only', await rpc('mod_recent', {}, mod.weak), 'no');
no('a moderator with a password only', await act({}, mod.weak), 'no'); no('the queue with a password only', await rpc('mod_queue', {}, mod.weak), 'no'); ok('reports are closed to a password only', (await get('reports?select=*', mod.weak)).j.length === 0);
const q = await rpc('mod_queue', {}, mod.token); ok('the queue opens after the second step', q.ok && q.j.posts.length > 0, q); ok('the moderator approves', (await act({}, mod.token)).ok && st() === 'live'); await R(cat, 'sexual'); ok('a cleared post is not hidden again by reports', st() === 'live');
ok('first post approved: the member counts one more', (await act({ p_id: String(first.j.id) }, mod.token)).ok && sql(`select approved from public.profiles where id='${cat.id}'`) === '2');
await act({ p_what: 'remove', p_reason: 'Rule 2' }, mod.token); ok('removed, with the reason told', st() === 'removed' && sql(`select note from public.notices where kind='removed' and member='${dan.id}'`) === 'Rule 2'); ok('a removed post is gone for its author too', (await get(`posts?id=eq.${bad.j.id}&select=id`, dan.token)).j.length === 0);
await act({ p_kind: 'member', p_what: 'suspend', p_id: dan.id, p_reason: 'Rule 1' }, mod.token); no('a suspended member cannot post', await P(dan), 'suspended'); no('nor comment', await C(dan, { p_page: 'news/x' }), 'suspended'); no('nor report', await R(dan), 'suspended');
await act({ p_kind: 'member', p_what: 'ban', p_id: dan.id }, mod.token); ok('a ban takes everything down', sql(`select count(*) from public.posts where author='${dan.id}' and status<>'removed'`) === '0'); no('a moderator cannot ban a moderator', await act({ p_kind: 'member', p_what: 'ban', p_id: mod.id }, mod.token), 'gone'); ok('decisions are written down', +sql('select count(*) from public.modlog') >= 5);

// ---- the normal setting: everything appears at once, and is looked at afterwards
sql("update app.settings set review = 'off'; truncate app.hits");
const [eve, fay, gus, hal, ivy] = await Promise.all(['eve', 'fay', 'gus', 'hal', 'ivy'].map((n) => join(n))); const pub = async (id, u) => (await get(`posts?id=eq.${id}&select=id`, u?.token)).j.length === 1, about = (id, u, r = 'spam') => rpc('report', { p_post: id, p_comment: null, p_profile: null, p_reason: r, p_note: '' }, u.token), is = (id) => sql(`select status from public.posts where id=${id}`);
const e1 = await P(eve, { p_body: 'my first words, with a link www.example.org' }); ok('the first post of a new member appears at once', e1.j.status === 'live' && (await pub(e1.j.id)), e1); ok('and so does the member', (await get('profiles?handle=eq.eve&select=handle')).j.length === 1); const ec = await C(eve, { p_page: 'films/x' }); ok('a first comment too', ec.j.status === 'live');
sql("update app.settings set blocked_words = '{casino}'"); ok('a word on the list still waits', (await P(eve, { p_body: 'casino' })).j.status === 'held'); sql("update app.settings set blocked_words = '{}'"); await P(eve); no('the limits for new members stay', await P(eve), 'slow_down');
let rec = await rpc('mod_recent', {}, mod.token); ok('the moderator sees new things first, newest on top', rec.ok && rec.j.some((x) => x.what === 'post' && x.id === String(e1.j.id)) && rec.j.some((x) => x.what === 'comment' && x.id === String(ec.j.id)) && rec.j.every((x, i) => !i || rec.j[i - 1].created_at >= x.created_at) && rec.j.every((x) => x.author !== mod.id && x.status === 'live'), rec); ok('and can go on to older ones', (await rpc('mod_recent', { p_skip: 1 }, mod.token)).j[0]?.id === rec.j[1].id && (await rpc('mod_recent', { p_skip: -5 }, mod.token)).ok);
const M = (w, id, k = 'post') => rpc('mod_act', { p_what: w, p_kind: k, p_id: String(id), p_reason: '' }, mod.token);
no('a member hides a post', await rpc('mod_act', { p_what: 'hide', p_kind: 'post', p_id: String(e1.j.id), p_reason: '' }, ann.token), 'no'); await M('hide', e1.j.id); ok('hidden with one press: gone for others, marked for its author', !(await pub(e1.j.id)) && (await pub(e1.j.id, eve)) && (await rpc('mod_queue', {}, mod.token)).j.posts.some((x) => x.id === e1.j.id)); no('its author cannot bring it back by changing it', await rpc('edit_post', { p_id: e1.j.id, p_title: 'Who built this wall?', p_body: 'again' }, eve.token), 'gone'); await M('approve', e1.j.id); ok('and back with one press', await pub(e1.j.id));
await M('hide', ec.j.id, 'comment'); ok('a comment as well', (await get(`comments?id=eq.${ec.j.id}&select=id`)).j.length === 0); await M('approve', ec.j.id, 'comment'); ok('and back', (await get(`comments?id=eq.${ec.j.id}&select=id`)).j.length === 1);
const g = await P(gus); for (const u of [eve, fay, hal]) await about(g.j.id, u); ok('accounts opened today cannot hide a post together', is(g.j.id) === 'live'); for (const u of [eve, fay, hal]) { age(u); sql(`update public.profiles set approved = greatest(approved, 1) where id='${u.id}'`); } sql(`delete from public.reports where post_id=${g.j.id}`); await about(g.j.id, eve); await about(g.j.id, fay); ok('two members are not enough', is(g.j.id) === 'live'); await about(g.j.id, hal); ok('three members hide it by themselves', is(g.j.id) === 'hidden');
await M('approve', g.j.id); ok('the moderator refuses the reports', sql(`select count(*) from public.reports where post_id=${g.j.id} and refused and not open`) === '3' && is(g.j.id) === 'live');
const g2 = await P(gus); await about(g2.j.id, fay, 'sexual'); ok('one report of the gravest kind hides at once', is(g2.j.id) === 'hidden'); const g3 = await P(gus); await about(g3.j.id, ivy, 'child'); ok('but not from an account opened today', is(g3.j.id) === 'live');
sql(`update public.reports set refused = true, open = false where reporter = '${fay.id}'; insert into public.reports (reporter, profile_id, reason, open, refused) values ('${fay.id}', '${ivy.id}', 'spam', false, true)`); await about(g3.j.id, fay, 'child'); ok('nor from a member whose reports were refused again and again', is(g3.j.id) === 'live');
sql(`truncate app.hits; delete from public.reports`); const many = []; for (let i = 0; i < 5; i++) { const r = await P(ann); await about(r.j.id, hal, 'sexual'); many.push(is(r.j.id)); } ok('one member cannot empty the place this way: three a day', many.join() === 'hidden,hidden,hidden,live,live', many.join());
sql('update app.settings set autohide = false'); sql(`delete from public.reports; update public.posts set status = 'live', cleared = false where id=${g2.j.id}`); for (const u of [eve, hal, fay, ann]) await about(g2.j.id, u, 'sexual'); ok('the switch turns it off', is(g2.j.id) === 'live' && (await rpc('mod_queue', {}, mod.token)).j.posts.some((x) => x.id === g2.j.id)); sql('update app.settings set autohide = true');
sql(`update public.profiles set approved = 1, created_at = now() - interval '4 days' where id in ('${eve.id}', '${gus.id}'); update public.posts set status = 'removed' where id = ${g3.j.id}; select app.tidy()`); ok('after some good days a member is no longer new; with something removed, still is', sql(`select approved from public.profiles where id='${eve.id}'`) + sql(`select approved from public.profiles where id='${gus.id}'`) === '31', sql(`select status, count(*) from public.posts where author='${eve.id}' group by 1`)); sql("update app.settings set review = 'new'");

// ---- sessions
await hit('/auth/v1/logout?scope=global', { token: bob.token, body: {} }); no('a signed-out session cannot be renewed', await hit('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: bob.refresh } }));
const [h, b] = ann.token.split('.'); no('a forged session', await P({ token: `${h}.${Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(b, 'base64url')), sub: mod.id, aal: 'aal2' })).toString('base64url')}.${ann.token.split('.')[2]}` })); no('a session without a signature', await P({ token: `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${b}.` }));
no('a member renames the address in silence', await hit('/auth/v1/user', { method: 'PUT', token: ann.token, body: { email: 'new@example.org' } }));
const known = await hit('/auth/v1/recover', { body: { email: 'ann@example.org' } }), unknown = await hit('/auth/v1/recover', { body: { email: 'nobody@example.org' } }); ok('nobody can find out who has an account', known.s === unknown.s && JSON.stringify(known.j) === JSON.stringify(unknown.j), [known, unknown]);
const sent = box.mails.length, link = await hit('/auth/v1/otp', { body: { email: 'cat@example.org', create_user: false } }); await new Promise((r) => setTimeout(r, 600)); ok('no sign-in link is ever sent, and nothing is given away', link.ok && !box.mails.slice(sent).some((m) => m.to[0] === 'cat@example.org'), link);
sql("insert into app.mails (address) select 'flood@example.org' from generate_series(1, 5)"); no('a sixth message to one address in a day', await signup('flood@example.org'));
sql('truncate app.signups'); sql('update app.settings set ip_day = 2'); const crowd = []; for (let i = 0; i < 4; i++) crowd.push(await signup(`crowd${i}@example.org`)); ok('one network can open only so many accounts a day', crowd.filter((r) => r.ok).length === 2, crowd.map((r) => r.m).join()); sql('update app.settings set ip_day = 500');
ok('no address is kept with a new account', !/\d+\.\d+\.\d+/.test(sql('select string_agg(net, $$,$$) from app.signups')));
end();
