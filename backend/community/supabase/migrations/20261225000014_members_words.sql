-- What members write, in the reader's language. A page asks for the texts a reader has in front of them; each text is translated once for each language and kept beside the original (public.translations).
-- A visitor can only name a text that is up and a language of the site, never send words of their own. The free part of each day is shared out: so much for all, for one network and for one author. When it is used up the originals show until the next day.
alter table app.settings add column translating boolean not null default false, -- the switch for all of this
  add column tr_day int not null default 8800,     -- of the 10,000 units a day that are free; the rest is a margin
  add column tr_net int not null default 1500,     -- one network of visitors
  add column tr_author int not null default 2500,  -- the texts of one member
  add column tr_fresh int not null default 700;    -- the texts of a member whose first contributions have not been up long
alter table public.translations add column article text not null default '' check (char_length(article) <= 90000);
grant select (article) on public.translations to anon, authenticated;
create table app.tr_jobs (
  id bigint generated always as identity primary key,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  part text not null check (part in ('text', 'article')),
  lang text not null,
  mark text not null,                 -- of the words it was asked for, so that an answer to old words is thrown away
  state text not null default 'new' check (state in ('new', 'taken', 'done', 'failed')),
  cost int not null, tries int not null default 1, day date not null default current_date, at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id) = 1),
  unique nulls not distinct (post_id, comment_id, part, lang)
);
alter table app.tr_jobs enable row level security;
revoke all on app.tr_jobs from public, anon, authenticated;
create function app.forget_article() returns trigger language plpgsql security definer set search_path = '' as $$ begin update public.translations set article = '' where post_id = new.id; return null; end $$;
create trigger forget_article after update of article on public.posts for each row when (old.article is distinct from new.article) execute function app.forget_article();
-- What was used today, counted in app.seen: only scrambled codes that are gone the next day, as for the views.
create function app.tr_code(what text) returns bytea language plpgsql security definer set search_path = '' as $$
declare salt text;
begin insert into app.salts (day) values (current_date) on conflict do nothing; select s.salt into salt from app.salts s where s.day = current_date; return extensions.digest(salt || 'tr:' || what, 'sha256'); end $$;
create function app.tr_used(what text) returns int language sql security definer set search_path = '' as $$ select coalesce((select n from app.seen where h = app.tr_code(what)), 0) $$;
create function app.tr_add(what text, k int) returns void language sql security definer set search_path = '' as $$ insert into app.seen as s (h, n) values (app.tr_code(what), greatest(k, 0)) on conflict (h) do update set n = greatest(s.n + k, 0) $$;
-- Asks for translations. The answer names the texts that are on their way; the page looks for them a little later.
create function public.translate(p_lang text, p_posts bigint[] default '{}', p_comments bigint[] default '{}', p_article bigint default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ua text := left(coalesce(hd ->> 'user-agent', ''), 300); ip inet; net text; o app.settings; x record; j app.tr_jobs; m text; c int; most int; jobs bigint[] := '{}'; posts bigint[] := '{}'; comments bigint[] := '{}'; art boolean := false; again boolean;
begin
  select * into o from app.settings; if not o.translating then return '{"posts":[],"comments":[],"article":false}'; end if;
  if p_lang is null or p_lang <> all (array['en','ar','es','pt','fr','de','it','nl','ca','ru','uk','bg','sr','hr','sl','sk','cs','pl','hu','ro','sq','el','tr','uz','ka','he','fa','hi','th','vi','id','ms','fil','zh-Hans','zh-Hant','ja','ko','sv','no','da','fi','is','et','lt']) then perform app.fail('bad'); end if;
  if coalesce(cardinality(p_posts), 0) + coalesce(cardinality(p_comments), 0) > 40 then perform app.fail('bad'); end if;
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is null or ua !~ '^Mozilla/' or ua ~* 'bot|crawl|spider|slurp|preview|lighthouse|headless|python|curl|wget' then return '{"posts":[],"comments":[],"article":false}'; end if;
  net := 'net:' || host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end);
  perform pg_advisory_xact_lock(hashtextextended('translate', 7));
  for x in
    select 'text' part, p.id pid, null::bigint cid, p.author, p.lang, p.title || E'\n' || p.body said from public.posts p where p.id = any (p_posts) and p.status = 'live' and not exists (select 1 from public.translations t where t.post_id = p.id and t.lang = p_lang)
    union all select 'text', null, k.id, k.author, 'en', k.body from public.comments k left join public.posts q on q.id = k.post_id where k.id = any (p_comments) and k.status = 'live' and (k.post_id is null or q.status = 'live') and not exists (select 1 from public.translations t where t.comment_id = k.id and t.lang = p_lang)
    union all select 'article', p.id, null, p.author, p.lang, p.article from public.posts p join public.translations t on t.post_id = p.id and t.lang = p_lang and t.src <> p_lang and t.article = '' where p.id = p_article and p.status = 'live' and p.size > 0
  loop
    if regexp_replace(x.said, 'https?://\S+|@\w+', '', 'g') !~ '[[:alpha:]]{2}' then continue; end if;
    m := md5(x.said); select * into j from app.tr_jobs t where t.post_id is not distinct from x.pid and t.comment_id is not distinct from x.cid and t.part = x.part and t.lang = p_lang; again := j.id is not null;
    if not (again and j.mark = m and j.state in ('new', 'taken') and j.at > now() - interval '150 seconds') then
      if again and j.mark = m and j.day = current_date and j.tries >= 3 then continue; end if;
      -- The team's own texts are in the language they say they are, its comments in English.
      if x.lang = p_lang and exists (select 1 from public.profiles where id = x.author and role = 'mod') then continue; end if;
      c := ceil((char_length(x.said) / 2.2 + 330 * ceil(char_length(x.said) / 2600.0)) * 0.0091 + (char_length(x.said) / 1.9 + 30) * 0.0273);
      select case when p.role = 'mod' then o.tr_day when p.approved < 3 then o.tr_fresh else o.tr_author end into most from public.profiles p where p.id = x.author;
      if most is null or app.tr_used('all') + c > o.tr_day or app.tr_used(net) + c > o.tr_net or app.tr_used('by:' || x.author) + c > most then continue; end if;
      perform app.tr_add('all', c), app.tr_add(net, c), app.tr_add('by:' || x.author, c);
      insert into app.tr_jobs as t (post_id, comment_id, part, lang, mark, cost) values (x.pid, x.cid, x.part, p_lang, m, c)
        on conflict (post_id, comment_id, part, lang) do update set mark = excluded.mark, cost = excluded.cost, state = 'new', at = now(), tries = case when t.day = current_date and t.mark = excluded.mark then t.tries + 1 else 1 end, day = current_date returning * into j;
      jobs := jobs || j.id;
    end if;
    if x.part = 'article' then art := true; elsif x.pid is not null then posts := posts || x.pid; else comments := comments || x.cid; end if;
  end loop;
  if cardinality(jobs) > 0 then perform app.call('translate', jsonb_build_object('jobs', jobs)); end if;
  return jsonb_build_object('posts', posts, 'comments', comments, 'article', art);
end $$;
-- For our own function only: takes the work, and brings it back.
create function public.srv_tr_take(p_ids bigint[]) returns table (id bigint, lang text, part text, title text, body text) language sql security definer set search_path = '' as $$
  with t as (update app.tr_jobs j set state = 'taken' where j.id = any (p_ids) and j.state = 'new' returning j.*)
  select t.id, t.lang, t.part, case when t.part = 'text' then coalesce(p.title, '') else '' end, case when t.part = 'article' then p.article else coalesce(p.body, k.body) end from t left join public.posts p on p.id = t.post_id left join public.comments k on k.id = t.comment_id where coalesce(p.status, k.status) = 'live'
$$;
create function app.tr_settle(j app.tr_jobs, spent int) returns void language plpgsql security definer set search_path = '' as $$
declare who uuid := (select author from public.posts where id = j.post_id union all select author from public.comments where id = j.comment_id);
begin if j.day = current_date then perform app.tr_add('all', spent - j.cost); if who is not null then perform app.tr_add('by:' || who, spent - j.cost); end if; end if; end $$;
create function public.srv_tr_done(p_id bigint, p_src text, p_title text, p_body text, p_cost int) returns boolean language plpgsql security definer set search_path = '' as $$
declare j app.tr_jobs; said text; st text;
begin
  update app.tr_jobs set state = 'done' where id = p_id and state = 'taken' returning * into j; if j.id is null then return false; end if;
  perform app.tr_settle(j, p_cost);
  if j.post_id is not null then select case when j.part = 'article' then article else title || E'\n' || body end, status into said, st from public.posts where id = j.post_id for update; else select body, status into said, st from public.comments where id = j.comment_id for update; end if;
  if st is distinct from 'live' or md5(said) <> j.mark then return false; end if;
  if j.part = 'article' then update public.translations set article = left(p_body, 90000) where post_id = j.post_id and lang = j.lang; return found; end if;
  -- A text that is in the reader's language already gets an empty line, so that nobody asks again.
  insert into public.translations (post_id, comment_id, lang, src, title, body, maker) values (j.post_id, j.comment_id, j.lang, case when p_src ~ '^[a-zA-Z-]{2,8}$' then p_src else 'und' end, left(p_title, 400), left(p_body, 10000), 'machine') on conflict do nothing; return true;
end $$;
create function public.srv_tr_failed(p_id bigint, p_cost int, p_stop boolean default false) returns void language plpgsql security definer set search_path = '' as $$
declare j app.tr_jobs;
begin
  update app.tr_jobs set state = 'failed' where id = p_id and state = 'taken' returning * into j; if j.id is null then return; end if;
  perform app.tr_settle(j, p_cost); if p_stop then perform app.tr_add('all', 300); end if; -- the service says no: ask less and less today
end $$;
revoke execute on function app.forget_article(), app.tr_code(text), app.tr_used(text), app.tr_add(text, int), app.tr_settle(app.tr_jobs, int), public.translate(text, bigint[], bigint[], bigint), public.srv_tr_take(bigint[]), public.srv_tr_done(bigint, text, text, text, int), public.srv_tr_failed(bigint, int, boolean) from public, anon, authenticated;
grant execute on function public.translate(text, bigint[], bigint[], bigint) to anon, authenticated;
grant execute on function public.srv_tr_take(bigint[]), public.srv_tr_done(bigint, text, text, text, int), public.srv_tr_failed(bigint, int, boolean) to service_role;
notify pgrst, 'reload schema';
