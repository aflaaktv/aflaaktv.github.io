-- Pictures: a small copy for lists, what the picture shows, and who took it. Comments can be edited. Search looks into translations, whole articles and names too. A tab for posts that nobody answered yet.

-- ---------- pictures ----------
-- The small copy lies beside the picture under the same name with -s. It goes out and is deleted with it; when a picture is taken back, the small copy is deleted at once and the large one serves alone afterwards.
alter table public.photos add column small boolean not null default false,
  add column alt text not null default '' check (char_length(alt) <= 200),
  add column credit text not null default '' check (char_length(credit) <= 120);
grant select (small, alt, credit) on public.photos to anon, authenticated;
create function app.small_path(p text) returns text language sql immutable set search_path = '' as $$ select regexp_replace(p, '\.jpg$', '-s.jpg') $$;
-- Called by the function `photo` with the server key: is this the caller's own picture, not in a post yet and without a small copy?
create function public.srv_photo_small(p_owner uuid, p_id uuid, p_bytes int, p_done boolean default false) returns text language plpgsql security definer set search_path = '' as $$
declare f public.photos;
begin
  select * into f from public.photos where id = p_id and owner = p_owner and kind = 'post' and post_id is null and stored = 'held' and want = 'held' and not small for update;
  if f.id is null or p_bytes is null or p_bytes < 1 or p_bytes > 200000 then perform app.fail('photo'); end if;
  if p_done then update public.photos set small = true, bytes = f.bytes + p_bytes where id = f.id; end if;
  return app.small_path(f.path);
end $$;
drop function public.srv_photo_work(uuid);
create function public.srv_photo_work(p_owner uuid default null) returns table (id uuid, path text, stored text, act text, small text) language sql stable security definer set search_path = '' as $$
  select f.id, f.path, f.stored, case when f.want = 'gone' or f.owner is null or (f.kind = 'post' and f.post_id is null) or (f.kind = 'avatar' and not exists (select 1 from public.profiles q where q.avatar = f.id)) then 'delete' when f.want = 'live' then 'publish' else 'withdraw' end,
    case when f.small then app.small_path(f.path) end
  from public.photos f
  where (p_owner is null or f.owner = p_owner) and (f.want = 'gone' or f.owner is null or (f.want = 'live' and f.stored = 'held') or (f.want = 'held' and f.stored = 'photos')
    or (f.created_at < now() - interval '1 day' and ((f.kind = 'post' and f.post_id is null) or (f.kind = 'avatar' and not exists (select 1 from public.profiles q where q.avatar = f.id)))))
  order by f.created_at limit 100
$$;
drop function public.srv_photo_done(uuid, text);
create function public.srv_photo_done(p_id uuid, p_act text, p_small boolean default null) returns void language sql security definer set search_path = '' as $$
  delete from public.photos where id = p_id and p_act = 'delete';
  update public.photos set stored = case p_act when 'publish' then 'photos' else 'held' end, small = small and coalesce(p_small, true) where id = p_id and p_act in ('publish', 'withdraw');
$$;
create or replace function public.srv_paths(p_owner uuid) returns table (path text, stored text) language sql stable security definer set search_path = '' as $$
  select path, stored from public.photos where owner = p_owner union all select app.small_path(path), stored from public.photos where owner = p_owner and small $$;
-- What a picture shows and who took it, written by the member who put it up, before or after the post goes out.
create function public.photo_words(p_id uuid, p_alt text, p_credit text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); a text := app.clean(p_alt, 200, false); c text := app.clean(p_credit, 120, false);
begin
  perform app.check_open(); perform app.limit_to(p.id, 'photo_words', 40, 100);
  if p.role <> 'mod' and (app.has_blocked_word(a || ' ' || c) or app.has_link(a || ' ' || c)) then perform app.fail('no_links'); end if;
  update public.photos f set alt = a, credit = c where f.id = p_id and f.owner = p.id and f.kind = 'post' and f.want <> 'gone' and (f.post_id is null or exists (select 1 from public.posts x where x.id = f.post_id and x.status in ('live', 'held') and not x.locked));
  if not found then perform app.fail('gone'); end if;
end $$;

-- ---------- editing a comment ----------
-- Its translations go with the old words by the trigger that is there since the translations came. Nobody is told again.
create function public.edit_comment(p_id bigint, p_body text) returns text language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); c public.comments; b text := app.clean(p_body, 2000); st text;
begin
  perform app.check_open();
  select * into c from public.comments where id = p_id and author = p.id for update;
  if c.id is null or c.status not in ('live', 'held') then perform app.fail('gone'); end if;
  if c.post_id is not null and p.role <> 'mod' and not exists (select 1 from public.posts x where x.id = c.post_id and x.status = 'live') then perform app.fail('gone'); end if;
  if c.post_id is not null and p.role <> 'mod' and exists (select 1 from public.posts x where x.id = c.post_id and x.locked) then perform app.fail('locked'); end if;
  if char_length(b) < 2 then perform app.fail('empty'); end if;
  if b = c.body then return c.status; end if;
  perform app.limit_to(p.id, 'edit', 20, 60);
  st := case when c.status = 'held' then 'held' else app.gate(p, b, 0) end;
  update public.comments set body = b, status = st, cleared = false, edited_at = now() where id = c.id;
  return st;
end $$;

-- ---------- search ----------
create or replace function app.on_post() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'DELETE' then new.words := to_tsvector('simple', app.norm(new.title || ' ' || new.body || ' ' || coalesce(new.article, ''))); return new; end if; return old;
end $$;
drop trigger words on public.posts;
create trigger words before insert or update of title, body, article on public.posts for each row execute function app.on_post();
update public.posts set article = article where article is not null;
create index translations_words on public.translations using gin (to_tsvector('simple', app.norm(title || ' ' || body))) where post_id is not null;
create or replace function public.find_posts(p_words text) returns setof bigint language plpgsql stable security definer set search_path = '' as $$
declare n text := left(app.norm(p_words), 80); q tsquery; w text;
begin
  select to_tsquery('simple', string_agg(quote_literal(x) || ':*', ' & ')) into q from (select x from regexp_split_to_table(n, '[^[:alnum:]]+') x where x <> '' limit 6) y;
  if q is null then return; end if;
  -- These scripts put no spaces between words, so there the text is looked through as it stands.
  if n ~ '[\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF]' then
    w := btrim(n); if char_length(w) < 2 then return; end if;
    return query select z.id from (
      select p.id from public.posts p where p.status = 'live' and p.lang in ('zh-Hans', 'zh-Hant', 'ja', 'th') and position(w in app.norm(p.title || ' ' || p.body)) > 0
      union select t.post_id from public.translations t join public.posts p on p.id = t.post_id where p.status = 'live' and t.lang in ('zh-Hans', 'zh-Hant', 'ja', 'th') and position(w in app.norm(t.title || ' ' || t.body)) > 0) z order by z.id desc limit 300;
    return;
  end if;
  return query select z.id from (
    select p.id from public.posts p where p.status = 'live' and p.words @@ q
    union select t.post_id from public.translations t join public.posts p on p.id = t.post_id where p.status = 'live' and t.post_id is not null and to_tsvector('simple', app.norm(t.title || ' ' || t.body)) @@ q
    union select p.id from public.profiles a join public.posts p on p.author = a.id where p.status = 'live' and a.approved > 0 and to_tsvector('simple', app.norm(a.name || ' ' || a.handle)) @@ q) z order by z.id desc limit 300;
end $$;

-- ---------- a tab for posts without an answer ----------
create or replace function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector, p.quote, p.best, p.idea, p.film, null::text, null::text, p.size
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab not in ('ideas', 'ideas_new') or p.idea is not null)
    and (p_tab <> 'articles' or p.size is not null)
    and (p_tab <> 'open' or (p.replies = 0 and not p.locked and p.idea is null and p.created_at < now() - interval '1 hour'))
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

revoke all on function app.small_path(text), public.srv_photo_small(uuid, uuid, int, boolean), public.srv_photo_work(uuid), public.srv_photo_done(uuid, text, boolean), public.srv_paths(uuid), public.photo_words(uuid, text, text), public.edit_comment(bigint, text) from public, anon, authenticated;
grant execute on function public.photo_words(uuid, text, text), public.edit_comment(bigint, text) to authenticated;
grant execute on function public.srv_photo_small(uuid, uuid, int, boolean), public.srv_photo_work(uuid), public.srv_photo_done(uuid, text, boolean), public.srv_paths(uuid) to service_role;
