// Every ten minutes, called by our own database: puts photos in their place, keeps the subscriber list right, and sends one message when the site has something new.
import { say, internal, db, settle, resend, esc } from '../_shared/server.js';
import { newsLetter, dropContact, FROM } from '../_shared/letters.js';
const env = (k) => Deno.env.get(k), SITE = env('AFLAAK_TEST_SITE') ?? 'https://aflaak.tv', MOST = 950; // the free plan holds 1,000 readers
const seg = { ar: env('RESEND_SEGMENT_AR') ?? 'b9da1e79-053e-4d72-ac3f-0ef8c5276243', en: env('RESEND_SEGMENT_EN') ?? '431e21dc-24e7-4859-9eef-61bd395e1e14' }; // the two lists of readers, not secret
async function readers(m) {
  let n = m.count, done = 0;
  // People who left through the link in a message.
  for (const l of ['ar', 'en']) for (let after = '', go = !!seg[l]; go; ) { const r = await resend(`/segments/${seg[l]}/contacts?limit=100${after && `&after=${after}`}`); if (!r.ok) break; const left = r.body.data.filter((c) => c.unsubscribed).map((c) => c.email.toLowerCase()); if (left.length) { const gone = await db('srv_letter_left', { p_emails: left }), x = await db('srv_mail_left', { p_emails: left }); n -= x + gone.length; for (const e of gone) await dropContact(e); m.change = m.change.filter((c) => !left.includes(c.email) || !c.want); }
    for (const e of await db('srv_mail_strangers', { p_emails: r.body.data.filter((c) => !c.unsubscribed).map((c) => c.email.toLowerCase()) })) await dropContact(e); after = r.body.data.at(-1)?.id; go = r.body.has_more && !!after; }
  for (const c of m.change) {
    const old = c.old?.split(' ')[0];
    if (old && (!c.want || old !== c.email || !c.old.endsWith(' ' + c.lang))) { const r = await dropContact(old); if (!r.ok && r.status !== 404) continue; if (c.state === 'on') n--; }
    if (!c.want) { await db('srv_mail_done', { p_id: c.id, p_state: 'none', p_address: null }); done++; continue; }
    if (n >= MOST) { if (c.state !== 'full') await db('srv_mail_done', { p_id: c.id, p_state: 'full', p_address: null }); continue; }
    await dropContact(c.email);                                       // a person who left once and ticked the box again starts clean
    const r = await resend('/contacts', 'POST', { email: c.email, unsubscribed: false, segments: [{ id: seg[c.lang] }] });
    if (r.ok) { await db('srv_mail_done', { p_id: c.id, p_state: 'on', p_address: `${c.email} ${c.lang}` }); n++; done++; } else console.error('contact', r.status, r.body?.name);
  }
  return done;
}
async function letters(m) {
  const r = await fetch(`${SITE}/new.json`, { redirect: 'error' }); if (!r.ok) return 'no list';
  const list = (await r.json()).filter((x) => /^(film|article|news)\/[a-z0-9-]{1,90}$/.test(x.id) && x.ar && x.en), known = new Set(m.known), fresh = list.filter((x) => !known.has(x.id));
  if (!fresh.length) return 'nothing new';
  if (!m.on || !known.size) { await db('srv_mail_claim', { p_items: fresh.map((x) => x.id), p_state: 'seen' }); return 'noted'; }   // the letter is off, or this is the first run: nothing old is ever sent
  // One letter a week: on Saturday from 14:00 UTC, when the week's film is out. Until then the new pages wait.
  const now = new Date(env('AFLAAK_TEST_NOW') ?? Date.now()); if (now.getUTCDay() !== 6 || now.getUTCHours() < 14 || (m.last && now - new Date(m.last) < 864e5)) return 'waits for Saturday';
  // At most six pieces, films first; what does not fit is left out for good.
  const rank = { film: 0, article: 1, news: 2 }, pick = [...fresh].sort((a, b) => rank[a.kind] - rank[b.kind]), rest = pick.splice(6); if (rest.length) await db('srv_mail_claim', { p_items: rest.map((x) => x.id), p_state: 'seen' });
  const claimed = new Set(await db('srv_mail_claim', { p_items: pick.map((x) => x.id), p_state: 'sending' })), items = pick.filter((x) => claimed.has(x.id)), ids = items.map((x) => x.id);
  if (!items.length) return 'taken';
  const notes = [];
  for (const l of ['ar', 'en']) { const some = await resend(`/segments/${seg[l]}/contacts?limit=1`); if (some.ok && !some.body?.data?.length) { notes.push(`${l}:nobody`); continue; } const x = await resend('/broadcasts', 'POST', { segment_id: seg[l], from: FROM, name: `${ids[0]} ${l}`, ...newsLetter(items, l), send: true }); notes.push(`${l}:${x.ok ? 'sent' : `${x.status} ${x.body?.name ?? ''}`}`); }
  await db('srv_mail_mark', { p_items: ids, p_state: notes.every((x) => /:(sent|nobody)$/.test(x)) ? 'sent' : 'failed', p_note: notes.join(', ') });
  return notes.join(', ');
}
// Our own check of a letter: the newest page goes to a list that holds one reader, ours. With more readers nothing is sent.
async function trial(l) {
  if (!seg[l]) return 'no list'; const c = await resend(`/segments/${seg[l]}/contacts?limit=5`); if (!c.ok || c.body.data.length !== 1) return `readers: ${c.body?.data?.length ?? c.status}`;
  const x = await resend('/broadcasts', 'POST', { segment_id: seg[l], from: FROM, name: `trial ${l}`, ...newsLetter((await (await fetch(`${SITE}/new.json`, { redirect: 'error' })).json()).slice(0, 2), l), send: true }); return x.ok ? 'sent' : `${x.status} ${x.body?.name ?? ''}`;
}
// One line a day to the moderators when something waits for them.
async function remind(m) { if (!m.waiting) return; for (const to of m.mods.slice(0, 5)) if (await db('srv_mail_count', { p_address: `mod:${to}` })) await resend('/emails', 'POST', { from: FROM, to: [to], subject: `مجتمع أفلاك: ${m.waiting} بانتظار مراجعتك`, html: `<div dir="rtl" style="font:16px/1.7 Arial"><p>${esc(m.waiting)} من المنشورات والتعليقات والبلاغات تنتظر مراجعتك.</p><p><a href="https://aflaak.tv/ar/community/#/mod">افتح صفحة الإشراف</a></p></div>` }); }
// A request to remove something (the page /community/remove/): the moderators get it at once, and once more after a day if it is still open.
const WHY = { intimate: 'صورة حميمة نُشرت بلا إذن', private: 'معلومات خاصة', copyright: 'حقوق نشر', other: 'سبب آخر' };
async function removals() {
  const q = await db('srv_removals'); let n = 0;
  for (const x of q.list) {
    const rows = [['السبب', WHY[x.reason]], ['الرابط', x.link], ['ما كتبه', x.said || '-'], ['الاسم', x.name], ['بريده', x.email]].map(([k, v]) => `<p style="margin:0 0 8px"><b>${k}:</b> <bdi>${esc(v)}</bdi></p>`).join('');
    const line = x.reason === 'intimate' ? (x.hid ? 'أخفيناها فورًا حتى تقرر. والقرار مطلوب خلال 48 ساعة.' : 'لم تُخفَ تلقائيًا. والقرار مطلوب خلال 48 ساعة.') : 'ما زال ظاهرًا حتى تقرر.';
    let sent = !q.to.length; for (const to of q.to.slice(0, 5)) sent = (await resend('/emails', 'POST', { from: FROM, to: [to], subject: `${x.again ? 'تذكير: ' : ''}طلب إزالة رقم ${+x.id}`, html: `<div dir="rtl" style="font:16px/1.7 Arial"><p>${line}</p>${rows}<p>لا يصل ردك على هذه الرسالة إلى صاحب الطلب.</p></div>` })).ok || sent;
    if (sent) { await db('srv_removal_told', { p_id: x.id }); n++; }
  }
  return n;
}
Deno.serve(async (req) => {
  const out = {};
  try {
    if (req.method !== 'POST' || !(await internal(req))) return say(req, { error: 'no' }, 403);
    out.photos = await settle(); const { only, list } = (await req.json().catch(() => null)) ?? {}; if (only === 'photos') return say(req, out);
    if (only === 'trial') { out.trial = await trial(list); return say(req, out); }
    if (env('RESEND_API_KEY')) out.removals = await removals(); if (only) return say(req, out);
    if (env('RESEND_API_KEY')) { const m = await db('srv_mail_state'); if (seg.ar && seg.en) out.readers = await readers(m); out.letters = await letters(m); await remind(m); }
    return say(req, out);
  } catch (e) { console.error(e.message); return say(req, { ...out, error: 'try_again' }, 500); }
});
