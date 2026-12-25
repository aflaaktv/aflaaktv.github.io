-- Notifications on a member's phone or computer about replies, asked for by the member with a button, for each device. They follow the member's own choices in the settings, because they start where the notices start (app.tell).
-- A device's address belongs to the browser's maker (Google, Mozilla, Apple, Microsoft), whose service passes the message on; the message itself is locked for that one device. At most one in ten minutes: what came meanwhile is counted in the next.
create table app.push_subs (
  id bigint generated always as identity primary key, member uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) between 20 and 1000), p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'), auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  lang text not null default 'en' check (lang ~ '^[a-zA-Z-]{2,8}$'), fails int not null default 0, made_at timestamptz not null default now()
);
create index on app.push_subs (member);
create table app.push_marks (member uuid primary key references public.profiles (id) on delete cascade, upto bigint not null, at timestamptz not null default now()); -- the newest notice that was sent, and when
alter table app.push_subs enable row level security; alter table app.push_marks enable row level security; revoke all on app.push_subs, app.push_marks from public, anon, authenticated;
alter table app.settings add column push_key text not null default '', add column pushing boolean not null default true; -- the public half of the key pair, and the stop switch

create function public.set_push(p_endpoint text, p_key text, p_auth text, p_lang text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  -- Only the delivery services of the browsers: an address of any other kind would make our server call wherever a stranger likes.
  if coalesce(p_endpoint, '') !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)?push\.services\.mozilla\.com|web\.push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)/[A-Za-z0-9_./:%?=&~+-]+$' then perform app.fail('push'); end if;
  if coalesce(p_key, '') !~ '^[A-Za-z0-9_-]{87}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{22}$' or coalesce(p_lang, '') !~ '^[a-zA-Z-]{2,8}$' or char_length(p_endpoint) > 1000 then perform app.fail('push'); end if;
  perform app.limit_to(p.id, 'push', 10, 20);
  insert into app.push_subs as d (member, endpoint, p256dh, auth, lang) values (p.id, p_endpoint, p_key, p_auth, p_lang)
    on conflict (endpoint) do update set member = excluded.member, p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, fails = 0; -- the same browser with another account: it belongs to whoever is signed in now
  delete from app.push_subs where id in (select id from app.push_subs where member = p.id order by id desc offset 5);
  -- What is waiting already is no news.
  insert into app.push_marks as m (member, upto, at) values (p.id, coalesce((select max(id) from public.notices where member = p.id), 0), now() - interval '1 hour') on conflict (member) do update set upto = greatest(m.upto, excluded.upto);
end $$;
-- Whoever holds a device's address may stop it, signed in or not: the address is known to that browser alone.
create function public.drop_push(p_endpoint text) returns void language sql security definer set search_path = '' as $$ delete from app.push_subs where endpoint = p_endpoint $$;
create function public.push_key() returns text language sql stable security definer set search_path = '' as $$ select case when pushing then push_key else '' end from app.settings $$;
create function app.push_now(who uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select pushing and push_key <> '' from app.settings) and exists (select 1 from app.push_subs where member = who) and not exists (select 1 from app.push_marks where member = who and at > now() - interval '10 minutes') then perform app.call('push', '{}'); end if;
exception when others then null; -- a reply is never lost because the bell is broken
end $$;
create or replace function app.tell(who uuid, what text, by_whom uuid, pid bigint, cid bigint, n text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if who is null or who = by_whom then return; end if;
  if by_whom is not null and (exists (select 1 from public.blocks b where b.blocker = who and b.blocked = by_whom) or exists (select 1 from public.mutes m where m.muter = who and m.muted = by_whom)) then return; end if;
  if what not in ('approved', 'removed', 'suspended') and exists (select 1 from public.accounts a where a.id = who and what = any (a.quiet)) then return; end if;
  if what in ('like', 'follow', 'best') and exists (select 1 from public.notices x where x.member = who and x.kind = what and x.actor = by_whom and x.post_id is not distinct from pid and x.comment_id is not distinct from cid) then return; end if;
  insert into public.notices (member, kind, actor, post_id, comment_id, note) values (who, what, by_whom, pid, cid, n);
  if what in ('reply', 'comment', 'mention', 'quote', 'best') then perform app.push_now(who); end if;
end $$;
-- ---------- called by the function `push` with the server key ----------
-- Who is to be told now: members with news since the last time that they have not seen on the site. Asking marks them as told, so that two runs at once send nothing twice.
create function public.srv_push_work() returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb := '[]'; x record;
begin
  if not (select pushing from app.settings) then return r; end if;
  perform pg_advisory_xact_lock(hashtextextended('push', 19));
  for x in select n.member, max(n.id) top, count(*) c from public.notices n join app.push_marks m on m.member = n.member
    where n.id > m.upto and not n.seen and n.kind in ('reply', 'comment', 'mention', 'quote', 'best') and m.at < now() - interval '10 minutes' and exists (select 1 from app.push_subs d where d.member = n.member)
      and n.created_at > now() - interval '1 day' group by n.member order by min(n.id) limit 50 loop
    update app.push_marks set upto = x.top, at = now() where member = x.member;
    r := r || (select jsonb_build_object('n', x.c, 'kind', n.kind, 'who', coalesce(a.name, ''), 'post', n.post_id, 'page', c.page, 'comment', n.comment_id,
      'to', (select jsonb_agg(jsonb_build_object('id', d.id, 'endpoint', d.endpoint, 'key', d.p256dh, 'auth', d.auth, 'lang', d.lang)) from app.push_subs d where d.member = x.member))
      from public.notices n left join public.profiles a on a.id = n.actor and a.approved > 0 left join public.comments c on c.id = n.comment_id where n.id = x.top);
  end loop;
  return r;
end $$;
-- An address that the service no longer knows is deleted; one that fails five times in a row too.
create function public.srv_push_done(p_id bigint, p_state text) returns void language sql security definer set search_path = '' as $$
  update app.push_subs set fails = case when p_state = 'ok' then 0 else fails + 1 end where id = p_id; delete from app.push_subs where id = p_id and (p_state = 'gone' or fails >= 5) $$;
-- The key pair is made by the function itself the first time and kept in the vault; nobody ever sees or types it.
create function public.srv_push_keys(p_public text default null, p_private text default null) returns text language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  perform pg_advisory_xact_lock(hashtextextended('push', 20)); select decrypted_secret into k from vault.decrypted_secrets where name = 'push';
  if k is null and p_private is not null and p_public ~ '^[A-Za-z0-9_-]{87}$' then perform vault.create_secret(p_private, 'push'); update app.settings set push_key = p_public where true; k := p_private; end if;
  return k;
end $$;
-- The first call, while there is no key yet, lets the function make it.
create function app.push_due() returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select pushing from app.settings) then return; end if;
  if (select push_key = '' from app.settings) or exists (select 1 from public.notices n join app.push_marks m on m.member = n.member where n.id > m.upto and not n.seen and n.created_at > now() - interval '1 day' and m.at < now() - interval '10 minutes' and n.kind in ('reply', 'comment', 'mention', 'quote', 'best') and exists (select 1 from app.push_subs d where d.member = n.member)) then perform app.call('push', '{}'); end if;
end $$;
select cron.schedule('aflaak-push', '*/5 * * * *', 'select app.push_due()');
create or replace function public.my_data() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', (select email from auth.users where id = auth.uid()), 'profile', (select to_jsonb(p) from public.profiles p where id = auth.uid()), 'account', (select to_jsonb(a) from public.accounts a where id = auth.uid()),
    'posts', (select coalesce(jsonb_agg(to_jsonb(p) - 'words'), '[]') from public.posts p where author = auth.uid()), 'comments', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.comments c where author = auth.uid()),
    'photos', (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.photos f where owner = auth.uid()), 'likes', (select coalesce(jsonb_agg(to_jsonb(l)), '[]') from public.likes l where member = auth.uid()),
    'following', (select coalesce(jsonb_agg(p.handle), '[]') from public.follows f join public.profiles p on p.id = f.followed where follower = auth.uid()), 'blocked', (select coalesce(jsonb_agg(p.handle), '[]') from public.blocks b join public.profiles p on p.id = b.blocked where blocker = auth.uid()),
    'muted', (select coalesce(jsonb_agg(p.handle), '[]') from public.mutes m join public.profiles p on p.id = m.muted where muter = auth.uid()), 'topics', (select coalesce(jsonb_agg(topic), '[]') from public.topics where member = auth.uid()),
    'saved', (select coalesce(jsonb_agg(jsonb_build_object('post', post_id, 'at', created_at)), '[]') from public.saves where member = auth.uid()), 'record', (select to_jsonb(r) from public.records r where member = auth.uid()),
    'notifications', (select coalesce(jsonb_agg(to_jsonb(n) - 'actor'), '[]') from public.notices n where member = auth.uid()),
    'phones', (select coalesce(jsonb_agg(jsonb_build_object('address', d.endpoint, 'language', d.lang, 'since', d.made_at)), '[]') from app.push_subs d where d.member = auth.uid()),
    'reports', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.reports r where reporter = auth.uid())) where auth.uid() is not null
$$;
revoke all on function public.set_push(text, text, text, text), public.drop_push(text), public.push_key(), app.push_now(uuid), app.push_due(), public.srv_push_work(), public.srv_push_done(bigint, text), public.srv_push_keys(text, text) from public, anon, authenticated;
grant execute on function public.set_push(text, text, text, text) to authenticated;
grant execute on function public.drop_push(text), public.push_key() to anon, authenticated;
grant execute on function public.srv_push_work(), public.srv_push_done(bigint, text), public.srv_push_keys(text, text) to service_role;
