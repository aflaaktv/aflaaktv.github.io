-- A post counts as seen when it appears on the visitor's screen, in a list or on its own page. The page sends what was seen together, up to forty posts at a time.
-- One visitor counts once a day for each post, by the same daily code as in public.view, so seeing a post in the list and then opening it is still one. Pages (films, news, articles) keep counting when they are opened.
create function public.seen(p_posts bigint[]) returns table (id bigint, n bigint) language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ua text := left(coalesce(hd ->> 'user-agent', ''), 300); ip inet; net text; salt text; x bigint; k int; ok boolean; ids bigint[];
begin
  if p_posts is null or cardinality(p_posts) not between 1 and 40 then return; end if;
  -- Always in the same order, so that two visitors at once never wait for each other in a circle.
  select array_agg(p.id order by p.id) into ids from public.posts p where p.id = any (p_posts) and p.status = 'live'; if ids is null then return; end if;
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is not null and ua ~ '^Mozilla/' and ua !~* 'bot|crawl|spider|slurp|preview|lighthouse|headless|python|curl|wget' then
    net := host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end);
    insert into app.salts (day) values (current_date) on conflict do nothing; select s.salt into salt from app.salts s where s.day = current_date;
    foreach x in array ids loop
      insert into app.seen (h) values (extensions.digest(salt || 'one:' || net || ':' || ua || ':p/' || x, 'sha256')) on conflict do nothing; get diagnostics k = row_count; continue when k = 0;
      -- A phone company puts many people behind one address, and a list shows many posts: one network adds at most 100 to a post and 5000 to all posts in a day.
      insert into app.seen as s (h) values (extensions.digest(salt || 'list:' || net, 'sha256')) on conflict (h) do update set n = s.n + 1 returning s.n <= 5000 into ok; exit when not ok;
      insert into app.seen as s (h) values (extensions.digest(salt || 'net:' || net || ':p/' || x, 'sha256')) on conflict (h) do update set n = s.n + 1 returning s.n <= 100 into ok; continue when not ok;
      insert into public.views as v (post_id, n) values (x, 1) on conflict (post_id) do update set n = v.n + 1;
    end loop;
  end if;
  return query select v.post_id, v.n from public.views v where v.post_id = any (ids);
end $$;
revoke all on function public.seen(bigint[]) from public;
grant execute on function public.seen(bigint[]) to anon, authenticated;
