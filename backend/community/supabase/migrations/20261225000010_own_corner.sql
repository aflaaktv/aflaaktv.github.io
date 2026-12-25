-- What a member keeps for themselves: saved posts, followed topics, muted members. Nobody else can read any of it.
create table public.saves (
  id bigint generated always as identity primary key, -- a key of its own: with a key made of the two others, the web layer takes this table for a second road from posts to profiles and refuses the page's questions
  member uuid not null references public.profiles (id) on delete cascade,
  post_id bigint not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (member, post_id)
);
create index on public.saves (post_id);
create table public.topics (
  member uuid not null references public.profiles (id) on delete cascade,
  topic text not null check (topic in ('arch', 'civ', 'sci', 'odd')),
  created_at timestamptz not null default now(),
  primary key (member, topic)
);
create table public.mutes (
  muter uuid not null references public.profiles (id) on delete cascade,
  muted uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (muter, muted), check (muter <> muted)
);
create index on public.mutes (muted);
alter table public.saves enable row level security; alter table public.topics enable row level security; alter table public.mutes enable row level security;
create policy own on public.saves for select to authenticated using (member = (select auth.uid()));
create policy own on public.topics for select to authenticated using (member = (select auth.uid()));
create policy own on public.mutes for select to authenticated using (muter = (select auth.uid()));
revoke all on public.saves, public.topics, public.mutes from public, anon, authenticated;
grant select on public.saves, public.topics, public.mutes to authenticated;

create function public.set_save(p_post bigint, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  if p_on is not true then delete from public.saves where member = p.id and post_id = p_post; return; end if;
  if not exists (select 1 from public.posts where id = p_post and status = 'live') then perform app.fail('gone'); end if;
  if (select count(*) from public.saves where member = p.id) >= 1000 then perform app.fail('slow_down'); end if;
  insert into public.saves (member, post_id) values (p.id, p_post) on conflict do nothing;
end $$;
create function public.set_topic(p_topic text, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  if p_topic is null or p_topic not in ('arch', 'civ', 'sci', 'odd') then perform app.fail('bad'); end if;
  if p_on is true then insert into public.topics (member, topic) values (p.id, p_topic) on conflict do nothing; else delete from public.topics where member = p.id and topic = p_topic; end if;
end $$;
-- Muting is quieter than blocking: the muted member notices nothing and can still take part; the one who muted no longer sees them in lists or notifications.
create function public.set_mute(p_who uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then perform app.fail('sign_in'); end if;
  if p_on is not true then delete from public.mutes where muter = u and muted = p_who; return; end if;
  if p_who = u or not exists (select 1 from public.profiles where id = p_who) or not exists (select 1 from public.profiles where id = u) then perform app.fail('gone'); end if;
  if (select count(*) from public.mutes where muter = u) >= 2000 then perform app.fail('slow_down'); end if;
  insert into public.mutes (muter, muted) values (u, p_who) on conflict do nothing; delete from public.notices where member = u and actor = p_who;
end $$;
create function app.my_mutes() returns setof uuid language sql stable security definer set search_path = '' as $$ select muted from public.mutes where muter = auth.uid() $$;
create function app.my_topics() returns setof text language sql stable security definer set search_path = '' as $$ select topic from public.topics where member = auth.uid() $$;
create function app.my_saves() returns setof bigint language sql stable security definer set search_path = '' as $$ select post_id from public.saves where member = auth.uid() $$;

create or replace function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector, p.quote, p.best
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab <> 'following' or p.author in (select app.my_follows()) or p.topic in (select app.my_topics()))
    and (p_tab <> 'saved' or p.id in (select app.my_saves()))
    and (p_tab <> 'top' or p.created_at > now() - interval '60 days')
    and (p_author is not null or p_tab = 'saved' or p.author not in (select app.my_mutes()))
    and (p_words is null or p.id in (select public.find_posts(p_words)))
  order by (case when p_author is null and p_words is null and p_tab in ('new', 'talk') then p.pinned end) desc nulls last,
    case when p_tab = 'top' then p.likes + 2 * p.replies end desc nulls last, case when p_tab = 'talk' then p.last_at else p.created_at end desc
  limit 15 offset least(greatest(p_skip, 0), 3000)
$$;
create or replace function app.tell(who uuid, what text, by_whom uuid, pid bigint, cid bigint, n text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if who is null or who = by_whom then return; end if;
  if by_whom is not null and (exists (select 1 from public.blocks b where b.blocker = who and b.blocked = by_whom) or exists (select 1 from public.mutes m where m.muter = who and m.muted = by_whom)) then return; end if;
  if what not in ('approved', 'removed', 'suspended') and exists (select 1 from public.accounts a where a.id = who and what = any (a.quiet)) then return; end if;
  if what in ('like', 'follow', 'best') and exists (select 1 from public.notices x where x.member = who and x.kind = what and x.actor = by_whom and x.post_id is not distinct from pid and x.comment_id is not distinct from cid) then return; end if;
  insert into public.notices (member, kind, actor, post_id, comment_id, note) values (who, what, by_whom, pid, cid, n);
end $$;
create or replace function public.my_data() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', (select email from auth.users where id = auth.uid()), 'profile', (select to_jsonb(p) from public.profiles p where id = auth.uid()), 'account', (select to_jsonb(a) from public.accounts a where id = auth.uid()),
    'posts', (select coalesce(jsonb_agg(to_jsonb(p) - 'words'), '[]') from public.posts p where author = auth.uid()), 'comments', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.comments c where author = auth.uid()),
    'photos', (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.photos f where owner = auth.uid()), 'likes', (select coalesce(jsonb_agg(to_jsonb(l)), '[]') from public.likes l where member = auth.uid()),
    'following', (select coalesce(jsonb_agg(p.handle), '[]') from public.follows f join public.profiles p on p.id = f.followed where follower = auth.uid()), 'blocked', (select coalesce(jsonb_agg(p.handle), '[]') from public.blocks b join public.profiles p on p.id = b.blocked where blocker = auth.uid()),
    'muted', (select coalesce(jsonb_agg(p.handle), '[]') from public.mutes m join public.profiles p on p.id = m.muted where muter = auth.uid()), 'topics', (select coalesce(jsonb_agg(topic), '[]') from public.topics where member = auth.uid()),
    'saved', (select coalesce(jsonb_agg(jsonb_build_object('post', post_id, 'at', created_at)), '[]') from public.saves where member = auth.uid()),
    'notifications', (select coalesce(jsonb_agg(to_jsonb(n) - 'actor'), '[]') from public.notices n where member = auth.uid()),
    'reports', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.reports r where reporter = auth.uid())) where auth.uid() is not null
$$;
revoke execute on function public.set_save(bigint, boolean), public.set_topic(text, boolean), public.set_mute(uuid, boolean), app.my_mutes(), app.my_topics(), app.my_saves() from public, anon, authenticated;
grant execute on function public.set_save(bigint, boolean), public.set_topic(text, boolean), public.set_mute(uuid, boolean) to authenticated;
grant execute on function app.my_mutes(), app.my_topics(), app.my_saves() to anon, authenticated;
notify pgrst, 'reload schema';
