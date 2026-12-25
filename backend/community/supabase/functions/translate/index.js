// Translates what the database asks for. Only our own database can call it, and the database keeps the limits (public.translate).
import { say, internal, db } from '../_shared/server.js';
import { hide, prompt, read, pieces } from '../_shared/speak.js';
const TOKEN = (Deno.env.get('CF_AI_TOKEN') ?? '').match(/[\w-]{40,}/)?.[0] ?? '', CF = 'https://api.cloudflare.com/client/v4/accounts', MODEL = '@cf/google/gemma-4-26b-a4b-it', IN = 9091 / 1e6, OUT = 27273 / 1e6; // units of the free day for one token
const quiet = (e) => String(e?.message).replace(/[\w-]{24,}/g, '***'); // nothing that looks like a key ever reaches the log
const head = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' };
let account; const home = async () => (account ||= await db('srv_tr_account'));
async function one(lang, title, body, spent) {
  const [t, kept] = hide(title), [b] = hide(body, kept), most = Math.min(9000, 200 + Math.ceil((t.length + b.length) * 1.6));
  const r = await fetch(`${CF}/${await home()}/ai/run/${MODEL}`, { method: 'POST', headers: head, signal: AbortSignal.timeout(75000), body: JSON.stringify({ messages: prompt(lang, t, b), max_completion_tokens: most, temperature: 0.1, chat_template_kwargs: { enable_thinking: false } }) });
  const j = await r.json(), u = j.result?.usage; if (u) spent.n += (u.prompt_tokens ?? 0) * IN + (u.completion_tokens ?? 0) * OUT; if (!r.ok) throw new Error(`model ${r.status} ${j.errors?.[0]?.code ?? ''}`);
  const said = j.result?.choices?.[0]?.message?.content ?? j.result?.response; if (typeof said !== 'string') throw new Error(`answer ${Object.keys(j.result ?? {})} ${j.result?.choices?.[0]?.finish_reason ?? ''}`);
  return read(said, { title: t, body: b, kept, lang });
}
async function job(x) {
  const spent = { n: 0 };
  try {
    let r;
    if (x.part === 'text') r = await one(x.lang, x.title, x.body, spent);
    else { const list = pieces(x.body), out = []; for (let i = 0; i < list.length; i += 4) out.push(...await Promise.all(list.slice(i, i + 4).map(async (p) => { const y = await one(x.lang, '', p, spent); return y.same ? p : y.body; }))); r = { body: out.join('\n\n') }; }
    await db('srv_tr_done', { p_id: x.id, p_src: r.same ? x.lang : r.from ?? '', p_title: r.title ?? '', p_body: r.body ?? '', p_cost: Math.ceil(spent.n) });
  } catch (e) { console.error('translate', x.id, x.lang, quiet(e)); await db('srv_tr_failed', { p_id: x.id, p_cost: Math.ceil(spent.n), p_stop: /^model (429|403|401)|4006/.test(e.message) }); }
}
Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST' || !(await internal(req))) return say(req, { error: 'no' }, 403);
    const { jobs } = await req.json(), list = await db('srv_tr_take', { p_ids: jobs }), work = (async () => { const next = async () => { for (let x; (x = list.shift()); ) await job(x); }; await Promise.all(Array.from({ length: 5 }, next)); })();
    EdgeRuntime.waitUntil(work); return say(req, { ok: true }, 202);
  } catch (e) { console.error(quiet(e)); return say(req, { error: 'try_again' }, 500); }
});
