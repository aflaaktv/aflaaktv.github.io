-- AFLAAK community: what only the server itself may do (files, mail, housekeeping).
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
create extension if not exists supabase_vault with schema vault;

-- A key that the database makes for itself. Nobody sees it: the database sends it to our own functions, which ask the database whether it is right.
do $$ begin if not exists (select 1 from vault.secrets where name = 'internal') then perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'internal'); end if; end $$;
create function public.srv_internal(k text) returns boolean language sql stable security definer set search_path = '' as $$
  select extensions.digest(k, 'sha256') = extensions.digest((select decrypted_secret from vault.decrypted_secrets where name = 'internal'), 'sha256')
$$;
create function app.call(fn text, body jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare u text := (select functions_url from app.settings);
begin
  if u = '' then return; end if;
  perform net.http_post(url := u || '/' || fn, body := body, headers := jsonb_build_object('Content-Type', 'application/json', 'x-internal', (select decrypted_secret from vault.decrypted_secrets where name = 'internal')), timeout_milliseconds := 20000);
end $$;

-- Supabase Auth hands every message with a code to this function instead of sending it. One address gets at most five a day, and the whole site stays inside the free plan.
create function app.send_code(event jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare mail text := lower(event -> 'user' ->> 'email'); d jsonb := event -> 'email_data'; act text := d ->> 'email_action_type'; to_ text := mail;
begin
  -- Not offered here, and answered in silence: an error would tell a stranger that this address has an account.
  if act in ('magiclink', 'invite') then return '{}'; end if;
  if act not in ('signup', 'recovery', 'reauthentication') then return '{"error":{"http_code":403,"message":"not_offered"}}'; end if;
  perform pg_advisory_xact_lock(9);
  if (select count(*) from app.mails where address = to_ and at > now() - interval '1 day') >= 5 then return case when act = 'recovery' then '{}' else '{"error":{"http_code":429,"message":"mail_limit"}}' end::jsonb; end if;
  if (select count(*) from app.mails where at > now() - interval '1 day') >= (select mails_day from app.settings) then return '{"error":{"http_code":429,"message":"mail_full"}}'; end if;
  insert into app.mails (address) values (to_);
  perform app.call('mail', jsonb_build_object('to', to_, 'act', act, 'code', d ->> 'token', 'lang', case when event -> 'user' -> 'user_metadata' ->> 'lang' = 'ar' then 'ar' else 'en' end));
  return '{}';
end $$;

-- ---------- photos: called by the function `photo` with the server key ----------
create function public.srv_photo_add(p_owner uuid, p_kind text, p_w int, p_h int, p_bytes int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles; s app.settings; fid uuid := gen_random_uuid(); fresh boolean;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text, 7));
  select * into p from public.profiles where id = p_owner; select * into s from app.settings;
  if p.id is null then perform app.fail('no_profile'); end if;
  if p.suspended_until > now() then perform app.fail('suspended'); end if;
  if (not s.uploads or not s.writing) and p.role <> 'mod' then perform app.fail('closed'); end if;
  if p_kind not in ('post', 'avatar') then perform app.fail('bad'); end if;
  fresh := p.approved < 3;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'photo', case when fresh then 6 else 20 end, case when fresh then 8 else 40 end); end if;
  if (select count(*) from public.photos where created_at > now() - interval '1 day') >= s.photos_day or (select coalesce(sum(bytes), 0) from public.photos) + p_bytes > s.storage_max then perform app.fail('full'); end if;
  insert into public.photos (id, owner, kind, w, h, bytes, path) values (fid, p.id, p_kind, p_w, p_h, p_bytes, p.id || '/' || fid || '.jpg');
  return jsonb_build_object('id', fid, 'path', p.id || '/' || fid || '.jpg');
end $$;
-- Files whose place does not match the rules yet: approved ones to move out, others to take back, forgotten ones to delete.
create function public.srv_photo_work(p_owner uuid default null) returns table (id uuid, path text, stored text, act text) language sql stable security definer set search_path = '' as $$
  select f.id, f.path, f.stored, case when f.want = 'gone' or f.owner is null or (f.kind = 'post' and f.post_id is null) or (f.kind = 'avatar' and not exists (select 1 from public.profiles q where q.avatar = f.id)) then 'delete' when f.want = 'live' then 'publish' else 'withdraw' end
  from public.photos f
  where (p_owner is null or f.owner = p_owner) and (f.want = 'gone' or f.owner is null or (f.want = 'live' and f.stored = 'held') or (f.want = 'held' and f.stored = 'photos')
    or (f.created_at < now() - interval '1 day' and ((f.kind = 'post' and f.post_id is null) or (f.kind = 'avatar' and not exists (select 1 from public.profiles q where q.avatar = f.id)))))
  order by f.created_at limit 100
$$;
create function public.srv_photo_done(p_id uuid, p_act text) returns void language sql security definer set search_path = '' as $$
  delete from public.photos where id = p_id and p_act = 'delete';
  update public.photos set stored = case p_act when 'publish' then 'photos' else 'held' end where id = p_id and p_act in ('publish', 'withdraw');
$$;
create function public.srv_paths(p_owner uuid) returns table (path text, stored text) language sql stable security definer set search_path = '' as $$ select path, stored from public.photos where owner = p_owner $$;

-- ---------- newsletter: called by the function `notify` with the server key ----------
create function public.srv_mail_state() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', s.mailing, 'known', (select coalesce(jsonb_agg(item), '[]') from app.sent),
    'change', (select coalesce(jsonb_agg(x), '[]') from (select a.id, lower(u.email) email, a.mail_lang lang, a.mail as want, a.mail_state state, a.mail_address old, a.mail_at from public.accounts a join auth.users u on u.id = a.id
      where (a.mail and a.mail_state = 'none') or (not a.mail and a.mail_state <> 'none') or (a.mail_state = 'on' and a.mail_address is distinct from lower(u.email) || ' ' || a.mail_lang) or (a.mail_state = 'full' and a.mail) order by a.mail_at limit 60) x),
    'count', (select count(*) from public.accounts where mail_state = 'on'),
    'waiting', (select count(*) from public.posts where status in ('held', 'hidden')) + (select count(*) from public.comments where status in ('held', 'hidden')) + (select count(*) from public.reports where open),
    'mods', (select coalesce(jsonb_agg(u.email), '[]') from public.profiles p join auth.users u on u.id = p.id where p.role = 'mod')) from app.settings s
$$;
create function public.srv_mail_done(p_id uuid, p_state text, p_address text) returns void language sql security definer set search_path = '' as $$ update public.accounts set mail_state = p_state, mail_address = p_address where id = p_id $$;
-- The reader pressed "unsubscribe" in a message.
create function public.srv_mail_left(p_emails text[]) returns int language sql security definer set search_path = '' as $$
  with x as (update public.accounts a set mail = false, mail_state = 'none', mail_at = now(), mail_address = null from auth.users u where u.id = a.id and lower(u.email) = any (p_emails) and a.mail_state = 'on' returning 1) select count(*)::int from x
$$;
-- Addresses on the mail list that no longer belong to anyone who asked for it (a deleted account, for example).
create function public.srv_mail_strangers(p_emails text[]) returns setof text language sql stable security definer set search_path = '' as $$
  select e from unnest(p_emails) e where not exists (select 1 from public.accounts a where a.mail_state = 'on' and split_part(a.mail_address, ' ', 1) = e)
$$;
-- Claims new items before anything is sent, so that no item can ever be sent twice.
create function public.srv_mail_claim(p_items text[], p_state text) returns setof text language sql security definer set search_path = '' as $$ insert into app.sent (item, state) select unnest(p_items), p_state on conflict do nothing returning item $$;
create function public.srv_mail_mark(p_items text[], p_state text, p_note text) returns void language sql security definer set search_path = '' as $$ update app.sent set state = p_state, note = left(p_note, 300), at = now() where item = any (p_items) $$;
create function public.srv_mail_count(p_address text) returns boolean language plpgsql security definer set search_path = '' as $$
begin if exists (select 1 from app.mails where address = p_address and at > now() - interval '20 hours') then return false; end if; insert into app.mails (address) values (p_address); return true; end $$;

-- ---------- housekeeping ----------
create function app.tidy() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from app.hits where at < now() - interval '2 days'; delete from app.signups where at < now() - interval '1 day'; delete from app.salts where day < current_date - 1; delete from app.mails where at < now() - interval '2 days';
  delete from public.notices where created_at < now() - interval '120 days';
  delete from public.posts where status = 'removed' and coalesce(edited_at, created_at) < now() - interval '180 days'; delete from public.comments where status = 'removed' and created_at < now() - interval '180 days';
  -- A member who took part for some days with nothing standing against them is no longer counted as new: the hourly limits get wider.
  update public.profiles p set approved = 3 where p.approved in (1, 2) and p.created_at < now() - interval '3 days' and (p.suspended_until is null or p.suspended_until < now())
    and (select count(*) from public.posts x where x.author = p.id and x.status = 'live') + (select count(*) from public.comments c where c.author = p.id and c.status = 'live') >= 3
    and not exists (select 1 from public.posts x where x.author = p.id and x.status in ('hidden', 'removed')) and not exists (select 1 from public.comments c where c.author = p.id and c.status in ('hidden', 'removed'));
  update public.reports set reporter = null where not open and created_at < now() - interval '180 days' and reporter is not null;
  -- Addresses that were never confirmed, and accounts that never chose a name.
  delete from auth.users where email_confirmed_at is null and created_at < now() - interval '3 days';
  delete from auth.users u where created_at < now() - interval '30 days' and not exists (select 1 from public.profiles p where p.id = u.id);
end $$;
create function app.tick() returns void language sql security definer set search_path = '' as $$ select app.call('notify', '{}') $$;
select cron.schedule('aflaak-tick', '*/10 * * * *', 'select app.tick()');
select cron.schedule('aflaak-tidy', '17 3 * * *', 'select app.tidy()');

revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.is_mod(), app.blocked_by_me(uuid), app.my_follows(), app.can_see_post(bigint) to anon, authenticated;
grant execute on function app.before_signup(jsonb), app.send_code(jsonb) to supabase_auth_admin;
revoke execute on function public.srv_internal(text), public.srv_photo_add(uuid, text, int, int, int), public.srv_photo_work(uuid), public.srv_photo_done(uuid, text), public.srv_paths(uuid), public.srv_mail_state(), public.srv_mail_done(uuid, text, text), public.srv_mail_left(text[]), public.srv_mail_strangers(text[]), public.srv_mail_claim(text[], text), public.srv_mail_mark(text[], text, text), public.srv_mail_count(text) from public, anon, authenticated;
grant execute on function public.srv_internal(text), public.srv_photo_add(uuid, text, int, int, int), public.srv_photo_work(uuid), public.srv_photo_done(uuid, text), public.srv_paths(uuid), public.srv_mail_state(), public.srv_mail_done(uuid, text, text), public.srv_mail_left(text[]), public.srv_mail_strangers(text[]), public.srv_mail_claim(text[], text), public.srv_mail_mark(text[], text, text), public.srv_mail_count(text) to service_role;
