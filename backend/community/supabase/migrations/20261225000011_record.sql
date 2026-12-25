-- A member's record: what they did in the community, put together from what is live. It is private until the member switches its link on, shows only the parts the member chose, and can be switched off again.
-- Nothing in it is a judgement of the member: it counts and lists, and a post that is gone, hidden or removed is not in it.
create table public.records (
  member uuid primary key references public.profiles (id) on delete cascade,
  is_on boolean not null default false,
  token text not null unique default translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_'),
  parts text[] not null default '{since,topics,posts,best,sources}',
  picks bigint[] not null default '{}',
  changed_at timestamptz not null default now()
);
alter table public.records enable row level security;
create policy own on public.records for select to authenticated using (member = (select auth.uid()));
revoke all on public.records from public, anon, authenticated;
grant select on public.records to authenticated;

create function app.links(t text) returns setof text language sql immutable set search_path = '' as $$ select rtrim((regexp_matches(t, 'https?://[^\s<>"''«»]+', 'g'))[1], '.,;:!?؟،)]') $$;
create function app.record_of(who uuid, parts text[], picks bigint[]) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select * from public.profiles where id = who),
  p as (select * from public.posts where author = who and status = 'live'),
  c as (select c.*, q.topic, q.title, q.author asker, q.best from public.comments c left join public.posts q on q.id = c.post_id where c.author = who and c.status = 'live' and (c.post_id is null or q.status = 'live')),
  l as (select distinct u, min(at) at from (select app.links(body) u, created_at at from p union all select app.links(body), created_at from c) x where u !~* '^https?://([a-z0-9-]+\.)*aflaak\.tv' group by u)
  select jsonb_build_object('name', me.name, 'handle', me.handle, 'day', now(), 'parts', parts)
    || case when 'since' = any (parts) then jsonb_build_object('since', me.created_at) else '{}' end
    || case when 'topics' = any (parts) then jsonb_build_object('topics', (select coalesce(jsonb_agg(jsonb_build_object('topic', topic, 'posts', a, 'sourced', s, 'comments', b) order by a + b desc), '[]') from (select topic, sum(a) a, sum(s) s, sum(b) b from (select topic, 1 a, (exists (select 1 from app.links(p.body)))::int s, 0 b from p union all select topic, 0, 0, 1 from c where topic is not null) x group by topic) y), 'pages', (select count(*) from c where page is not null)) else '{}' end
    || case when 'posts' = any (parts) then jsonb_build_object('posts', (select count(*) from p), 'list', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, kind, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p order by created_at desc limit 60) x)) else '{}' end
    || case when 'best' = any (parts) then jsonb_build_object(
      'best', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select post_id id, title, left(regexp_replace(body, '\s+', ' ', 'g'), 240) said, created_at at from c where best = id and asker <> who order by created_at desc limit 20) x),
      'liked', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, likes, created_at at from p where likes > 0 and id <> all (picks) order by likes desc, id limit 3) x),
      'picks', (select coalesce(jsonb_agg(to_jsonb(x) order by array_position(picks, x.id)), '[]') from (select id, topic, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 140) title, created_at at from p where id = any (picks)) x)) else '{}' end
    || case when 'sources' = any (parts) then jsonb_build_object('sources', (select count(*) from l), 'links', (select coalesce(jsonb_agg(u), '[]') from (select u from l order by at desc limit 40) x)) else '{}' end
  from me
$$;
-- The record behind a link. Without the right link, or while it is off, or for a suspended member, there is nothing to see.
create function public.record(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select app.record_of(r.member, r.parts, r.picks) from public.records r join public.profiles p on p.id = r.member where r.token = p_token and r.is_on and (p.suspended_until is null or p.suspended_until < now())
$$;
-- What the member sees while choosing: the settings, and the record as the link shows it.
create function public.my_record() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', coalesce(r.is_on, false), 'token', r.token, 'parts', coalesce(r.parts, '{since,topics,posts,best,sources}'), 'picks', (select coalesce(jsonb_agg(x.id order by array_position(r.picks, x.id)), '[]') from public.posts x where x.id = any (r.picks) and x.author = p.id and x.status = 'live'), 'record', app.record_of(p.id, coalesce(r.parts, '{since,topics,posts,best,sources}'), coalesce(r.picks, '{}')),
    'mine', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select id, left(case when title <> '' then title else regexp_replace(body, '\s+', ' ', 'g') end, 90) title from public.posts where author = p.id and status = 'live' order by created_at desc limit 60) x))
  from public.profiles p left join public.records r on r.member = p.id where p.id = auth.uid()
$$;
create function public.set_record(p_on boolean, p_parts text[], p_picks bigint[], p_new boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  if p_on is null or p_parts is null or not p_parts <@ array['since', 'topics', 'posts', 'best', 'sources'] or coalesce(cardinality(p_picks), 0) > 5 then perform app.fail('bad'); end if;
  if exists (select 1 from unnest(coalesce(p_picks, '{}')) k where not exists (select 1 from public.posts x where x.id = k and x.author = p.id and x.status = 'live')) then perform app.fail('gone'); end if;
  perform app.limit_to(p.id, 'record', 60, 200);
  insert into public.records as r (member, is_on, parts, picks) values (p.id, p_on, (select coalesce(array_agg(distinct k), '{}') from unnest(p_parts) k), coalesce(p_picks, '{}'))
    on conflict (member) do update set is_on = excluded.is_on, parts = excluded.parts, picks = excluded.picks, changed_at = now(), token = case when p_new then translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_') else r.token end;
  return public.my_record();
end $$;
create or replace function public.my_data() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', (select email from auth.users where id = auth.uid()), 'profile', (select to_jsonb(p) from public.profiles p where id = auth.uid()), 'account', (select to_jsonb(a) from public.accounts a where id = auth.uid()),
    'posts', (select coalesce(jsonb_agg(to_jsonb(p) - 'words'), '[]') from public.posts p where author = auth.uid()), 'comments', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.comments c where author = auth.uid()),
    'photos', (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.photos f where owner = auth.uid()), 'likes', (select coalesce(jsonb_agg(to_jsonb(l)), '[]') from public.likes l where member = auth.uid()),
    'following', (select coalesce(jsonb_agg(p.handle), '[]') from public.follows f join public.profiles p on p.id = f.followed where follower = auth.uid()), 'blocked', (select coalesce(jsonb_agg(p.handle), '[]') from public.blocks b join public.profiles p on p.id = b.blocked where blocker = auth.uid()),
    'muted', (select coalesce(jsonb_agg(p.handle), '[]') from public.mutes m join public.profiles p on p.id = m.muted where muter = auth.uid()), 'topics', (select coalesce(jsonb_agg(topic), '[]') from public.topics where member = auth.uid()),
    'saved', (select coalesce(jsonb_agg(jsonb_build_object('post', post_id, 'at', created_at)), '[]') from public.saves where member = auth.uid()), 'record', (select to_jsonb(r) from public.records r where member = auth.uid()),
    'notifications', (select coalesce(jsonb_agg(to_jsonb(n) - 'actor'), '[]') from public.notices n where member = auth.uid()),
    'reports', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.reports r where reporter = auth.uid())) where auth.uid() is not null
$$;
revoke execute on function app.links(text), app.record_of(uuid, text[], bigint[]), public.record(text), public.my_record(), public.set_record(boolean, text[], bigint[], boolean) from public, anon, authenticated;
grant execute on function public.record(text) to anon, authenticated;
grant execute on function public.my_record(), public.set_record(boolean, text[], bigint[], boolean) to authenticated;
notify pgrst, 'reload schema';
