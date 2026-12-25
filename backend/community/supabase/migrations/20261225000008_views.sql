-- How many times each post and article was opened. One view: one visitor opens one page on one day; opening it again that day adds nothing.
-- The address of the visitor is never kept. What stops a second count is a hash of the address, the browser's name and that one page, made with a salt of the day: it cannot show which pages one visitor read, and it is deleted the next day.
create table public.views (
  post_id bigint unique references public.posts (id) on delete cascade,
  page text unique check (page ~ '^(films|news|articles)/[a-z0-9-]{1,90}$'),
  n bigint not null default 0,
  check (num_nonnulls(post_id, page) = 1)
);
alter table public.views enable row level security;
create policy see on public.views for select to anon, authenticated using (page is not null or exists (select 1 from public.posts p where p.id = post_id));
revoke all on public.views from public, anon, authenticated;
grant select on public.views to anon, authenticated;
create table app.seen (h bytea primary key, day date not null default current_date, n int not null default 1);
create index on app.seen (day);
alter table app.seen enable row level security;
revoke all on app.seen from public, anon, authenticated;
create function public.view(p_post bigint default null, p_page text default null) returns bigint language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ua text := left(coalesce(hd ->> 'user-agent', ''), 300); ip inet; net text; salt text; what text; r bigint; ok boolean; k int;
begin
  if num_nonnulls(p_post, p_page) <> 1 then return null; end if;
  if p_post is not null and not exists (select 1 from public.posts where id = p_post and status = 'live') then return null; end if;
  if p_page is not null and p_page !~ '^(films|news|articles)/[a-z0-9-]{1,90}$' then return null; end if;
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
revoke all on function public.view(bigint, text) from public, anon, authenticated;
grant execute on function public.view(bigint, text) to anon, authenticated;
select cron.schedule('aflaak-views', '7 0 * * *', 'delete from app.seen where day < current_date');
