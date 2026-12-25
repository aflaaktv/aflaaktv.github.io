-- The daily game "Guess the Artifact": one discussion for each day's object (page 'guess/12'), with comments and views like the pages of the site. Days that have not come yet are refused, so that nobody can write ahead of the answer; tomorrow's opens a little early for the east of the world.
alter table public.comments drop constraint comments_page_check, add constraint comments_page_check check (page ~ '^((films|news|articles)/[a-z0-9-]{1,90}|guess/[1-9][0-9]{0,4})$');
alter table public.views drop constraint views_page_check, add constraint views_page_check check (page ~ '^((films|news|articles)/[a-z0-9-]{1,90}|guess/[1-9][0-9]{0,4})$');
create function app.is_page(p text) returns boolean language sql stable set search_path = '' as $$
  select case when p ~ '^(films|news|articles)/[a-z0-9-]{1,90}$' then true when p ~ '^guess/[1-9][0-9]{0,4}$' then substr(p, 7)::int <= ((now() at time zone 'utc' + interval '14 hours')::date - date '2026-12-25') + 1 else false end $$;
revoke all on function app.is_page(text) from public, anon, authenticated;
create or replace function public.add_comment(p_post bigint, p_page text, p_parent bigint, p_body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); b text := app.clean(p_body, 2000); x public.posts; par public.comments; st text; cid bigint; fresh boolean := p.approved < 3;
begin
  perform app.check_open();
  if char_length(b) < 2 then perform app.fail('empty'); end if;
  if (p_post is null) = (p_page is null) then perform app.fail('bad'); end if;
  if p_page is not null and not coalesce(app.is_page(p_page), false) then perform app.fail('bad'); end if;
  if p_post is not null then
    select * into x from public.posts where id = p_post;
    if x.id is null or x.status <> 'live' then perform app.fail('gone'); end if;
    if x.locked and p.role <> 'mod' then perform app.fail('locked'); end if;
    if exists (select 1 from public.blocks where blocker = x.author and blocked = p.id) then perform app.fail('blocked'); end if;
  end if;
  if p_parent is not null then
    select * into par from public.comments where id = p_parent;
    if par.id is null or par.status <> 'live' or par.post_id is distinct from p_post or par.page is distinct from p_page then perform app.fail('gone'); end if;
    if exists (select 1 from public.blocks where blocker = par.author and blocked = p.id) then perform app.fail('blocked'); end if;
  end if;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'comment', case when fresh then 8 else 30 end, case when fresh then 20 else 120 end, md5(app.norm(b) || coalesce(p_post::text, p_page))); end if;
  st := app.gate(p, b, 0);
  insert into public.comments (author, post_id, page, parent, body, status) values (p.id, p_post, p_page, coalesce(par.parent, par.id), b, st) returning id into cid;
  if st = 'live' then perform app.shown(p.id); perform app.announce(cid); end if;
  return jsonb_build_object('id', cid, 'status', st);
end $$;
create or replace function public.view(p_post bigint default null, p_page text default null) returns bigint language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ua text := left(coalesce(hd ->> 'user-agent', ''), 300); ip inet; net text; salt text; what text; r bigint; ok boolean; k int;
begin
  if num_nonnulls(p_post, p_page) <> 1 then return null; end if;
  if p_post is not null and not exists (select 1 from public.posts where id = p_post and status = 'live') then return null; end if;
  if p_page is not null and not coalesce(app.is_page(p_page), false) then return null; end if;
  what := coalesce('p/' || p_post, p_page);
  select v.n into r from public.views v where v.post_id = p_post or v.page = p_page;
  -- Programs that say what they are don't count, and neither does a request without an address.
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is null or ua !~ '^Mozilla/' or ua ~* 'bot|crawl|spider|slurp|preview|lighthouse|headless|python|curl|wget' then return r; end if;
  net := host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end);
  insert into app.salts (day) values (current_date) on conflict do nothing; select s.salt into salt from app.salts s where s.day = current_date;
  insert into app.seen (h) values (extensions.digest(salt || 'one:' || net || ':' || ua || ':' || what, 'sha256')) on conflict do nothing; get diagnostics k = row_count; if k = 0 then return r; end if;
  -- One network adds at most 40 views to a page and 400 to the whole site in a day, whatever names its browsers give.
  insert into app.seen as s (h) values (extensions.digest(salt || 'net:' || net || ':' || what, 'sha256')) on conflict (h) do update set n = s.n + 1 returning s.n <= 40 into ok; if not ok then return r; end if;
  insert into app.seen as s (h) values (extensions.digest(salt || 'all:' || net, 'sha256')) on conflict (h) do update set n = s.n + 1 returning s.n <= 400 into ok; if not ok then return r; end if;
  if p_post is not null then insert into public.views as v (post_id, n) values (p_post, 1) on conflict (post_id) do update set n = v.n + 1 returning v.n into r;
  else
    if r is null and (select count(*) from public.views where page is not null) >= 20000 then return null; end if;
    insert into public.views as v (page, n) values (p_page, 1) on conflict (page) do update set n = v.n + 1 returning v.n into r;
  end if;
  return r;
end $$;
