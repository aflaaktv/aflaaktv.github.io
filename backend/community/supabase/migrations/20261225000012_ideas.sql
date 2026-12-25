-- Topics that members suggest for a coming film. A suggestion is a discussion with a state: open, under study, chosen, or out with its film.
-- Everything that holds for a discussion holds for it (reading without an account, reports, blocks, limits, comments), and a like on it is a vote, one for each member.
alter table public.posts add column idea text check (idea in ('open', 'study', 'chosen', 'out')), add column film text check (film ~ '^[a-z0-9-]{2,80}$');
create index on public.posts (idea, likes desc) where idea is not null;
grant select (idea, film) on public.posts to anon, authenticated;
create or replace function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector, p.quote, p.best, p.idea, p.film
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab not in ('ideas', 'ideas_new') or p.idea is not null)
    and (p_tab <> 'following' or p.author in (select app.my_follows()) or p.topic in (select app.my_topics()))
    and (p_tab <> 'saved' or p.id in (select app.my_saves()))
    and (p_tab <> 'top' or p.created_at > now() - interval '60 days')
    and (p_author is not null or p_tab = 'saved' or p.author not in (select app.my_mutes()))
    and (p_words is null or p.id in (select public.find_posts(p_words)))
  order by (case when p_author is null and p_words is null and p_tab in ('new', 'talk') then p.pinned end) desc nulls last,
    case when p_tab = 'ideas' then p.idea = 'out' end nulls last, case when p_tab = 'ideas' then p.likes end desc nulls last,
    case when p_tab = 'top' then p.likes + 2 * p.replies end desc nulls last, case when p_tab = 'talk' then p.last_at else p.created_at end desc
  limit 15 offset least(greatest(p_skip, 0), 3000)
$$;
create function public.add_idea(p_topic text, p_title text, p_body text, p_lang text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); r jsonb;
begin
  if p.role <> 'mod' then perform app.limit_to(p.id, 'idea', 3, 6); end if;
  r := public.add_post('talk', p_topic, p_title, p_body, '{}', p_lang);
  update public.posts set idea = 'open' where id = (r->>'id')::bigint; return r;
end $$;
-- Suggestions that share a word with the title someone is typing, so that the same topic is not asked for twice.
create function public.close_ideas(p_title text) returns table (id bigint, title text, likes int, idea text) language sql stable security definer set search_path = '' as $$
  with q as (select to_tsquery('simple', string_agg(quote_literal(w) || case when char_length(w) > 4 then ':*' else '' end, ' | ')) t from (select distinct w from regexp_split_to_table(left(app.norm(p_title), 140), '[^[:alnum:]]+') w where char_length(w) > 3 limit 12) x)
  select p.id, p.title, p.likes, p.idea from public.posts p, q where p.idea is not null and p.status = 'live' and not app.blocked_by_me(p.author) and to_tsvector('simple', app.norm(p.title)) @@ q.t
  order by ts_rank(to_tsvector('simple', app.norm(p.title)), q.t) desc, p.likes desc limit 4
$$;
-- The team's word on a suggestion. It is given on the server only; the member who suggested the topic hears of it.
create function app.set_idea(p_id bigint, p_state text, p_film text default null) returns text language plpgsql security definer set search_path = '' as $$
declare x public.posts;
begin
  select * into x from public.posts where id = p_id and idea is not null and status = 'live' for update; if x.id is null then perform app.fail('gone'); end if;
  if p_state is null or p_state not in ('open', 'study', 'chosen', 'out') or (p_state = 'out') <> (p_film is not null) then perform app.fail('bad'); end if;
  if x.idea = p_state and x.film is not distinct from p_film then return x.title; end if;
  update public.posts set idea = p_state, film = p_film where id = x.id;
  insert into public.modlog (action, target, reason) values ('idea', 'post:' || x.id, p_state || coalesce(' ' || p_film, ''));
  if p_state <> 'open' then perform app.tell(x.author, 'approved', null, x.id, null, 'idea:' || p_state); end if; return x.title;
end $$;
create or replace function app.record_of(who uuid, parts text[], picks bigint[]) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select * from public.profiles where id = who),
  p as (select * from public.posts where author = who and status = 'live'),
  c as (select c.*, q.topic, q.title, q.author asker, q.best from public.comments c left join public.posts q on q.id = c.post_id where c.author = who and c.status = 'live' and (c.post_id is null or q.status = 'live')),
  l as (select distinct u, min(at) at from (select app.links(body) u, created_at at from p union all select app.links(body), created_at from c) x where u !~* '^https?://([a-z0-9-]+\.)*aflaak\.tv' group by u)
  select jsonb_build_object('name', me.name, 'handle', me.handle, 'day', now(), 'parts', parts)
    || case when 'since' = any (parts) then jsonb_build_object('since', me.created_at) else '{}' end
    || case when 'topics' = any (parts) then jsonb_build_object('topics', (select coalesce(jsonb_agg(jsonb_build_object('topic', topic, 'posts', a, 'sourced', s, 'comments', b) order by a + b desc), '[]') from (select topic, sum(a) a, sum(s) s, sum(b) b from (select topic, 1 a, (exists (select 1 from app.links(p.body)))::int s, 0 b from p union all select topic, 0, 0, 1 from c where topic is not null) x group by topic) y), 'pages', (select count(*) from c where page is not null)) else '{}' end
    || case when 'posts' = any (parts) then jsonb_build_object('posts', (select count(*) from p), 'list', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, case when idea is null then kind else 'idea' end kind, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p order by created_at desc limit 60) x)) else '{}' end
    || case when 'best' = any (parts) then jsonb_build_object(
      'best', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select post_id id, title, left(regexp_replace(body, '\s+', ' ', 'g'), 240) said, created_at at from c where best = id and asker <> who order by created_at desc limit 20) x),
      'liked', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, likes, created_at at from p where likes > 0 and id <> all (picks) order by likes desc, id limit 3) x),
      'picks', (select coalesce(jsonb_agg(to_jsonb(x) order by array_position(picks, x.id)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p where id = any (picks)) x)) else '{}' end
    || case when 'sources' = any (parts) then jsonb_build_object('sources', (select count(*) from l), 'links', (select coalesce(jsonb_agg(u), '[]') from (select u from l order by at desc limit 40) x)) else '{}' end
  from me
$$;
revoke execute on function public.add_idea(text, text, text, text), public.close_ideas(text), app.set_idea(bigint, text, text), app.record_of(uuid, text[], bigint[]) from public, anon, authenticated;
grant execute on function public.add_idea(text, text, text, text) to authenticated;
grant execute on function public.close_ideas(text) to anon, authenticated;
notify pgrst, 'reload schema';
