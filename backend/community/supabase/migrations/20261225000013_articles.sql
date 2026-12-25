-- Whole articles by members. An article is a discussion with a long text and its sources beside it: title and short introduction are the post's own, so lists, search, likes, comments, reports, blocks and limits hold as they are.
-- It shows at once under the member's name, like any post, and the page says that a member wrote it and that the team did not read it first.
alter table public.posts add column article text check (char_length(article) <= 30000), add column sources text check (char_length(sources) <= 4000), add column size int generated always as (char_length(article)) stored;
create index on public.posts (created_at desc) where size is not null;
grant select (article, sources, size) on public.posts to anon, authenticated;
create or replace function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector, p.quote, p.best, p.idea, p.film, null::text, null::text, p.size
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab not in ('ideas', 'ideas_new') or p.idea is not null)
    and (p_tab <> 'articles' or p.size is not null)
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
create function app.article_text(p public.profiles, pid bigint, p_article text, p_sources text) returns void language plpgsql security definer set search_path = '' as $$
declare a text := app.clean(p_article, 30000); s text := app.clean(p_sources, 4000);
begin
  if char_length(a) < 600 then perform app.fail('short'); end if;
  update public.posts set article = a, sources = s, status = case when status = 'live' and p.role <> 'mod' and app.has_blocked_word(a || ' ' || s) then 'held' else status end where id = pid;
end $$;
create function public.add_article(p_topic text, p_title text, p_intro text, p_article text, p_sources text, p_photos uuid[], p_lang text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); r jsonb; pid bigint;
begin
  if char_length(coalesce(p_article, '')) < 600 then perform app.fail('short'); end if;
  if char_length(coalesce(p_intro, '')) > 400 then perform app.fail('too_long'); end if;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'article', 2, 4); end if;
  r := public.add_post('talk', p_topic, p_title, p_intro, coalesce(p_photos, '{}'), p_lang); pid := (r->>'id')::bigint;
  perform app.article_text(p, pid, p_article, p_sources);
  return jsonb_build_object('id', pid, 'status', (select status from public.posts where id = pid));
end $$;
create function public.edit_article(p_id bigint, p_title text, p_intro text, p_article text, p_sources text) returns text language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  if not exists (select 1 from public.posts where id = p_id and author = p.id and size is not null) then perform app.fail('gone'); end if;
  if char_length(coalesce(p_intro, '')) > 400 then perform app.fail('too_long'); end if;
  perform public.edit_post(p_id, p_title, p_intro); perform app.article_text(p, p_id, p_article, p_sources);
  return (select status from public.posts where id = p_id);
end $$;
create or replace function app.record_of(who uuid, parts text[], picks bigint[]) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select * from public.profiles where id = who),
  p as (select * from public.posts where author = who and status = 'live'),
  c as (select c.*, q.topic, q.title, q.author asker, q.best from public.comments c left join public.posts q on q.id = c.post_id where c.author = who and c.status = 'live' and (c.post_id is null or q.status = 'live')),
  l as (select distinct u, min(at) at from (select app.links(concat_ws(E'\n', body, article, sources)) u, created_at at from p union all select app.links(body), created_at from c) x where u !~* '^https?://([a-z0-9-]+\.)*aflaak\.tv' group by u)
  select jsonb_build_object('name', me.name, 'handle', me.handle, 'day', now(), 'parts', parts)
    || case when 'since' = any (parts) then jsonb_build_object('since', me.created_at) else '{}' end
    || case when 'topics' = any (parts) then jsonb_build_object('topics', (select coalesce(jsonb_agg(jsonb_build_object('topic', topic, 'posts', a, 'sourced', s, 'comments', b) order by a + b desc), '[]') from (select topic, sum(a) a, sum(s) s, sum(b) b from (select topic, 1 a, (exists (select 1 from app.links(concat_ws(E'\n', p.body, p.article, p.sources))))::int s, 0 b from p union all select topic, 0, 0, 1 from c where topic is not null) x group by topic) y), 'pages', (select count(*) from c where page is not null)) else '{}' end
    || case when 'posts' = any (parts) then jsonb_build_object('posts', (select count(*) from p), 'list', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, case when size is not null then 'article' when idea is not null then 'idea' else kind end kind, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p order by created_at desc limit 60) x)) else '{}' end
    || case when 'best' = any (parts) then jsonb_build_object(
      'best', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select post_id id, title, left(regexp_replace(body, '\s+', ' ', 'g'), 240) said, created_at at from c where best = id and asker <> who order by created_at desc limit 20) x),
      'liked', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, likes, created_at at from p where likes > 0 and id <> all (picks) order by likes desc, id limit 3) x),
      'picks', (select coalesce(jsonb_agg(to_jsonb(x) order by array_position(picks, x.id)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p where id = any (picks)) x)) else '{}' end
    || case when 'sources' = any (parts) then jsonb_build_object('sources', (select count(*) from l), 'links', (select coalesce(jsonb_agg(u), '[]') from (select u from l order by at desc limit 40) x)) else '{}' end
  from me
$$;
revoke execute on function app.article_text(public.profiles, bigint, text, text), public.add_article(text, text, text, text, text, uuid[], text), public.edit_article(bigint, text, text, text, text), app.record_of(uuid, text[], bigint[]) from public, anon, authenticated;
grant execute on function public.add_article(text, text, text, text, text, uuid[], text), public.edit_article(bigint, text, text, text, text) to authenticated;
notify pgrst, 'reload schema';
