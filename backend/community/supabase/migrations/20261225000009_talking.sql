-- Mentions, quoting a post, the best answer to a question, and a switch for each kind of notification.
alter table public.posts add column quote bigint references public.posts (id) on delete set null, add column best bigint references public.comments (id) on delete set null;
create index on public.posts (quote) where quote is not null;
grant select (quote, best) on public.posts to anon, authenticated;
alter table public.accounts add column quiet text[] not null default '{}';
alter table public.notices drop constraint notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('comment', 'reply', 'mention', 'quote', 'best', 'like', 'follow', 'approved', 'removed', 'suspended'));

create or replace function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector, p.quote, p.best
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab <> 'following' or p.author in (select app.my_follows()))
    and (p_tab <> 'top' or p.created_at > now() - interval '60 days')
    and (p_words is null or p.id in (select public.find_posts(p_words)))
  order by (case when p_author is null and p_words is null and p_tab in ('new', 'talk') then p.pinned end) desc nulls last,
    case when p_tab = 'top' then p.likes + 2 * p.replies end desc nulls last, case when p_tab = 'talk' then p.last_at else p.created_at end desc
  limit 15 offset least(greatest(p_skip, 0), 3000)
$$;

-- A member may switch off any kind of notification except the team's own decisions.
create or replace function app.tell(who uuid, what text, by_whom uuid, pid bigint, cid bigint, n text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if who is null or who = by_whom then return; end if;
  if by_whom is not null and exists (select 1 from public.blocks b where b.blocker = who and b.blocked = by_whom) then return; end if;
  if what not in ('approved', 'removed', 'suspended') and exists (select 1 from public.accounts a where a.id = who and what = any (a.quiet)) then return; end if;
  if what in ('like', 'follow', 'best') and exists (select 1 from public.notices x where x.member = who and x.kind = what and x.actor = by_whom and x.post_id is not distinct from pid and x.comment_id is not distinct from cid) then return; end if;
  insert into public.notices (member, kind, actor, post_id, comment_id, note) values (who, what, by_whom, pid, cid, n);
end $$;
create function public.set_quiet(p_kinds text[]) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then perform app.fail('sign_in'); end if;
  if not coalesce(p_kinds, '{}') <@ array['comment', 'reply', 'mention', 'quote', 'best', 'like', 'follow'] then perform app.fail('bad'); end if;
  update public.accounts set quiet = (select coalesce(array_agg(distinct k), '{}') from unnest(p_kinds) k) where id = auth.uid();
end $$;
-- @name in a text tells that member, five members at most for one text, and nobody who has heard of the same text already.
create function app.mentioned(t text, by_whom uuid, pid bigint, cid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare w uuid;
begin
  for w in select q.id from (select h, min(o) o from (select lower((regexp_matches(t, '(?:^|[^A-Za-z0-9_@/.])@([A-Za-z0-9_]{3,20})(?![A-Za-z0-9_@]|\.[A-Za-z0-9])', 'g'))[1]) h, generate_series(1, 1000) o) m group by h order by min(o) limit 5) z join public.profiles q on q.handle = z.h loop
    if not exists (select 1 from public.notices x where x.member = w and x.actor = by_whom and x.post_id is not distinct from pid and x.comment_id is not distinct from cid) then perform app.tell(w, 'mention', by_whom, pid, cid); end if;
  end loop;
end $$;
create or replace function app.announce(cid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare c public.comments; up uuid; pa uuid;
begin
  select * into c from public.comments where id = cid;
  select author into up from public.comments where id = c.parent; select author into pa from public.posts where id = c.post_id;
  perform app.tell(up, 'reply', c.author, c.post_id, c.id);
  if pa is distinct from up then perform app.tell(pa, 'comment', c.author, c.post_id, c.id); end if;
  perform app.mentioned(c.body, c.author, c.post_id, c.id);
end $$;

drop function public.add_post(text, text, text, text, uuid[], text);
create function public.add_post(p_kind text, p_topic text, p_title text, p_body text, p_photos uuid[], p_lang text, p_quote bigint default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); t text := app.clean(p_title, 140, false); b text := app.clean(p_body, 5000); n int := coalesce(array_length(p_photos, 1), 0); st text; pid bigint; fresh boolean := p.approved < 3; q public.posts;
begin
  perform app.check_open();
  if p_kind not in ('post', 'talk') or p_topic not in ('arch', 'civ', 'sci', 'odd') or p_kind is null or p_topic is null then perform app.fail('bad'); end if;
  if p_kind = 'talk' and char_length(t) < 5 then perform app.fail('title'); end if;
  if p_quote is not null then
    select * into q from public.posts where id = p_quote; if q.id is null or q.status <> 'live' then perform app.fail('gone'); end if;
    if exists (select 1 from public.blocks where blocker = q.author and blocked = p.id) then perform app.fail('blocked'); end if;
  end if;
  if char_length(b) < 2 and n = 0 then perform app.fail('empty'); end if;
  if n > 4 or (select count(distinct x) from unnest(p_photos) x) <> n then perform app.fail('photo'); end if;
  if n > 0 and (select count(*) from public.photos f where f.id = any (p_photos) and f.owner = p.id and f.kind = 'post' and f.post_id is null and f.want = 'held') <> n then perform app.fail('photo'); end if;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'post', case when fresh then 3 else 8 end, case when fresh then 6 else 25 end, nullif(md5(app.norm(t || b)), md5(''))); end if;
  st := app.gate(p, t || ' ' || b, n);
  insert into public.posts (author, kind, topic, title, body, lang, status, quote) values (p.id, p_kind, p_topic, case when p_kind = 'talk' then t else '' end, b, case when p_lang ~ '^[a-zA-Z-]{2,8}$' then p_lang else 'en' end, st, p_quote) returning id into pid;
  if n > 0 then update public.photos f set post_id = pid, place = array_position(p_photos, f.id), want = case st when 'live' then 'live' else 'held' end where f.id = any (p_photos); end if;
  if st = 'live' then perform app.shown(p.id); perform app.tell(q.author, 'quote', p.id, pid, null); perform app.mentioned(t || ' ' || b, p.id, pid, null); end if;
  return jsonb_build_object('id', pid, 'status', st);
end $$;
-- Whoever opened a discussion may mark one answer as the best, change it, or take it back. It is that person's choice, not a proof.
create function public.set_best(p_post bigint, p_comment bigint) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); x public.posts; c public.comments;
begin
  select * into x from public.posts where id = p_post and author = p.id and kind = 'talk' and status = 'live' for update; if x.id is null then perform app.fail('gone'); end if;
  if p_comment is null then update public.posts set best = null where id = x.id; return; end if;
  select * into c from public.comments where id = p_comment and post_id = x.id and status = 'live'; if c.id is null then perform app.fail('gone'); end if;
  perform app.limit_to(p.id, 'best', 20, 60);
  update public.posts set best = c.id where id = x.id; perform app.tell(c.author, 'best', p.id, x.id, c.id);
end $$;
create function app.best_gone() returns trigger language plpgsql security definer set search_path = '' as $$ begin update public.posts set best = null where best = new.id; return null; end $$;
create trigger best_gone after update of status on public.comments for each row when (new.status in ('removed', 'gone')) execute function app.best_gone();
create or replace function public.whoami() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('profile', (select jsonb_build_object('id', id, 'handle', handle, 'name', name, 'bio', bio, 'avatar', avatar, 'role', role, 'approved', approved, 'suspended_until', case when suspended_until > now() then case when suspended_until = 'infinity' then 'forever' else suspended_until::text end end) from public.profiles where id = auth.uid()),
    'mail', (select jsonb_build_object('on', mail, 'lang', mail_lang, 'state', mail_state) from public.accounts where id = auth.uid()), 'quiet', (select to_jsonb(quiet) from public.accounts where id = auth.uid()), 'unseen', (select count(*) from public.notices where member = auth.uid() and not seen), 'mod', app.is_mod()) where auth.uid() is not null
$$;
revoke execute on function public.set_quiet(text[]), public.set_best(bigint, bigint), public.add_post(text, text, text, text, uuid[], text, bigint), app.mentioned(text, uuid, bigint, bigint), app.best_gone() from public, anon, authenticated;
grant execute on function public.set_quiet(text[]), public.set_best(bigint, bigint), public.add_post(text, text, text, text, uuid[], text, bigint) to authenticated;
notify pgrst, 'reload schema';
