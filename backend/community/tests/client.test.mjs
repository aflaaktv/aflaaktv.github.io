// The page's own code (src/community/api.js), used as a visitor, a member and a moderator would, against the local copy.
process.env.PUBLIC_AFLAAK_COMMUNITY = 'local'; import sharp from 'sharp';
import { sql, ok, end, setup, codeFor, totp, wait, PASS } from './kit.mjs';
setup();
globalThis.addEventListener = () => {};
// Each person has a browser of their own: a separate copy of the code with separate storage.
async function browser(n) { const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; return { api: (await import(`../../../src/community/api.js?${n}`)).api, use: () => (globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }) }; }
const fails = async (name, f, code) => { try { await f(); ok(name, false, 'went through'); } catch (e) { ok(name, e.message === code, e.message); } };
const jpg = new Blob([await sharp({ create: { width: 900, height: 600, channels: 3, background: '#a9824a' } }).jpeg().toBuffer()], { type: 'image/jpeg' });
async function person(n, mail) {
  const b = await browser(n), { api } = b, email = `${n}@example.org`, o = await api.state(); ok(`${n}: may join`, o.signups && (await api.handleFree(n))); await api.signUp({ email: ` ${n}@Example.org `, password: PASS, lang: 'ar' });
  await fails(`${n}: a wrong code`, () => api.confirm(email, '00000000'), 'bad_code'); await api.confirm(email, await codeFor(email)); const before = await api.me(); ok(`${n}: a confirmed address without a page yet`, before && !before.profile, before);
  await api.join({ handle: n, name: `Name ${n}`, adult: true, terms: o.terms, mail, lang: 'ar' }); b.me = await api.me(); ok(`${n}: has a page`, b.me.profile.handle === n && b.me.mail.on === mail, b.me); return b;
}
const guest = await browser('guest'), ana = await person('ana', true), bob = await person('bob', false); const { api: A } = ana, { api: B } = bob, { api: G } = guest;
ok('a visitor is nobody', (await G.me()) === null && !G.signedIn());
// posts with photos, waiting and then seen
ana.use(); const pic = await A.upload(jpg, 'post'), p = await A.addPost({ kind: 'talk', topic: 'odd', title: 'هل من مدينة تحت البحر؟', body: 'أسأل عن طريق بيميني', photos: [pic.id], lang: 'ar' }); ok('the first post waits', p.status === 'held', p);
const mine = await A.post(p.id); ok('its author sees it, photo included', mine.status === 'held' && mine.author.handle === 'ana' && (await fetch(mine.photos[0].src)).ok, mine);
guest.use(); ok('nobody else does', !(await G.post(p.id)) && !(await G.feed({})).some((x) => x.id === p.id));
// a moderator, with the second step
bob.use(); sql(`update public.profiles set role='mod', approved=5 where handle='bob'`); ok('a password alone does not open moderation', !(await B.me()).mod); await fails('and shows no queue', () => B.queue(), 'no');
const f = await B.stepStart(); ok('the second step gives a picture to scan', f.qr.startsWith('data:image/svg') && f.secret.length > 15, f.qr.slice(0, 40)); await B.stepCheck(f.id, totp(f.secret)); ok('with the second step it opens', (await B.me()).mod && (await B.steps()).length === 1);
let q = await B.queue(); ok('the queue shows the post and its photo', q.posts.length === 1 && q.posts[0].title && (await fetch(q.posts[0].photos[0].src)).ok, q); await B.act('approve', 'post', p.id, ''); sql('select app.tick()');
guest.use(); const seen = await wait(async () => { const x = await G.post(p.id); return x?.photos[0]?.src?.includes('/public/') && x; }); ok('approved: a visitor sees it with its photo', seen && (await fetch(seen.photos[0].src)).headers.get('content-type') === 'image/jpeg', seen);
ok('feeds, topics, search', (await G.feed({ topic: 'odd', tab: 'top' })).length === 1 && (await G.feed({ topic: 'arch' })).length === 0 && (await G.feed({ words: 'بيميني' })).length === 1 && (await G.feed({ kind: 'talk' })).length === 1);
await fails('a visitor writes', () => G.addPost({ kind: 'post', topic: 'arch', title: '', body: 'hello there', photos: [], lang: 'en' }), 'sign_in');
// comments under a post and under a film, likes, follows, notices
bob.use(); const c = await B.addComment({ post: p.id, body: 'سؤال جميل' }), c2 = await B.addComment({ page: 'films/king-tut', body: 'فيلم رائع' }); ok('comments appear', c.status === 'live' && c2.status === 'live'); await B.like({ post: p.id }, true); const id = (await B.member('ana')).id; await B.follow(id, true); ok('likes and follows stay', (await B.post(p.id)).liked && (await B.member('ANA')).followed && (await B.feed({ tab: 'following' })).length === 1);
ana.use(); const r = await A.addComment({ post: p.id, parent: c.id, body: 'شكرًا لك' }); ok('a reply', !!r.id); const ns = await A.notices(); ok('she hears of all of it', ['comment', 'like', 'follow', 'approved'].every((k) => ns.some((n) => n.kind === k)) && ns.find((n) => n.kind === 'like').actor.handle === 'bob', ns.map((n) => n.kind)); ok('the bell counts, then rests', (await A.me()).unseen >= 4); await A.readNotices(); ok('read', (await A.me()).unseen === 0);
guest.use(); const film = await G.comments({ page: 'films/king-tut' }); ok('a visitor reads the comments of a film', film.length === 1 && film[0].author.name === 'Name bob', film);
// profile, email choice, blocks, reports
ana.use(); await A.saveProfile('آنا', 'أحب المتاحف'); await A.setMail(false, 'en'); let me = await A.me(); ok('the page and the email choice change', me.profile.name === 'آنا' && me.mail.on === false && me.mail.lang === 'en', me); const av = await A.upload(new Blob([await sharp({ create: { width: 320, height: 320, channels: 3, background: '#355' } }).jpeg().toBuffer()], { type: 'image/jpeg' }), 'avatar'); ok('a profile photo waits too', (await A.setAvatar(av.id)) === 'held'); ok('and she sees it herself', (await fetch((await A.me()).profile.photo)).ok);
const bobId = sql(`select id from public.profiles where handle='bob'`); await A.block(bobId, true); ok('blocking', (await A.blocks())[0].handle === 'bob' && (await A.member('bob')).blocked); await A.block(bobId, false); ok('and back', (await A.blocks()).length === 0); await A.report({ comment: c.id, reason: 'spam', note: '' }); ok('a member cannot read the moderator\'s list', await A.recent().then(() => false, (x) => x.message === 'no'));
bob.use(); await B.modSettings({ signups: true, writing: true, uploads: true, review: 'off', autohide: true, mailing: false, words: ['casino', ''] }); q = await B.queue(); ok('settings and avatars reach the moderator', q.settings.blocked_words.length === 1 && q.avatars.length === 1 && q.avatars[0].src, q.settings); const nw = await B.recent(); ok('the newest things, with their photos', nw.length > 0 && nw[0].handle === 'ana' && nw.some((x) => x.photos[0]?.src?.includes('/public/')), nw); await B.act('hide', 'post', p.id); guest.use(); ok('one press hides it', !(await G.post(p.id))); bob.use(); await B.act('approve', 'post', p.id); guest.use(); ok('one press shows it again', !!(await G.post(p.id))); bob.use();
ana.use(); const e = await A.editPost(p.id, 'عنوان آخر', 'نص آخر'); ok('editing', ['live', 'held'].includes(e), e); const d = await A.data(); ok('her data in one file', JSON.stringify(d).includes('ana@example.org') && JSON.stringify(d).includes('نص آخر'));
// password, leaving, sessions
await fails('erasing with a wrong password', () => A.erase('Wrong-horse-42'), 'bad_login'); await A.signOut(); ok('signed out', !A.signedIn()); await fails('a wrong password', () => A.signIn('ana@example.org', 'Wrong-horse-42'), 'bad_login'); await A.signIn('ana@example.org', PASS); ok('back in', (await A.me()).profile.handle === 'ana');
await A.erase(PASS); ok('erased: page, posts, comments, photos', !A.signedIn() && !(await A.member('ana')) && !(await A.post(p.id)) && sql(`select count(*) from storage.objects where name like '${id}/%'`) === '0' && sql(`select count(*) from auth.users where email='ana@example.org'`) === '0');
end();
