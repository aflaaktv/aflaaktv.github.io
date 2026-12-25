-- The letter without an account: an address is asked for on the site, confirmed from its own mailbox, and only then joins the list of readers.
create table app.letter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 200),
  lang text not null check (lang in ('ar', 'en')),
  state text not null default 'asked' check (state in ('asked', 'yes', 'on', 'full')),   -- asked: waits for the press in the mailbox; yes: waits for the next run; on: is on the list
  key bytea,                                  -- only a scrambled form of the key in the letter
  net text,                                   -- scrambled network of the day, against floods; emptied after two days
  asked timestamptz not null default now()
);
alter table app.letter enable row level security;
-- The switch of the form: false closes it for everyone at once, and the letters go on.
alter table app.settings add column letter boolean not null default false;
create index on app.letter (key); create index on app.letter (net, asked);

create function public.letter_ask(p_email text, p_lang text) returns void language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; m text := lower(btrim(coalesce(p_email, ''))); l text := case when p_lang = 'ar' then 'ar' else 'en' end; ip inet; n text; k text; x app.letter; o app.settings;
begin
  select * into o from app.settings; if not o.mailing or not o.letter then perform app.fail('closed'); end if;
  if char_length(m) > 200 or m !~ '^[^@\s<>",;:]+@[^@\s<>",;:]+\.[^@\s<>",;:.]{2,}$' then perform app.fail('bad_email'); end if;
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is null then perform app.fail('try_again'); end if;
  insert into app.salts (day) values (current_date) on conflict do nothing;
  n := encode(extensions.digest((select salt from app.salts where day = current_date) || 'letter:' || host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end), 'sha256'), 'hex');
  perform pg_advisory_xact_lock(9);
  if (select count(*) from app.letter t where t.net = n and t.asked > now() - interval '1 day') >= 5 then perform app.fail('slow_down'); end if;
  select * into x from app.letter t where t.email = m;
  -- Whoever is on the list already, or was written to a moment ago, gets the same answer and no second letter: the page never tells a stranger who reads us.
  if x.state in ('yes', 'on', 'full') or x.asked > now() - interval '10 minutes' then return; end if;
  if exists (select 1 from public.accounts a join auth.users u on u.id = a.id where a.mail and lower(u.email) = m) then return; end if;
  if (select count(*) from app.mails where address = m and at > now() - interval '1 day') >= 2 then return; end if;
  -- Codes for signing in come first: the last twenty messages of the day are kept for them.
  if (select count(*) from app.mails where at > now() - interval '1 day') >= o.mails_day - 20 then perform app.fail('mail_full'); end if;
  k := encode(extensions.gen_random_bytes(24), 'hex');
  insert into app.letter as t (email, lang, key, net) values (m, l, extensions.digest(k, 'sha256'), n)
    on conflict (email) do update set lang = excluded.lang, key = excluded.key, net = excluded.net, asked = now();
  insert into app.mails (address) values (m);
  perform app.call('mail', jsonb_build_object('to', m, 'act', 'letter', 'code', k, 'lang', l));
end $$;

-- The press on the page that the letter opens. Pressing twice is no fault.
create function public.letter_yes(p_key text) returns boolean language plpgsql security definer set search_path = '' as $$
declare x app.letter;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{48}$' then return false; end if;
  select * into x from app.letter t where t.key = extensions.digest(p_key, 'sha256') and t.asked > now() - interval '2 days' for update;
  if x.id is null then return false; end if;
  if x.state = 'asked' then update app.letter set state = 'yes' where id = x.id; end if; return true;
end $$;

-- ---------- the function `notify` keeps both kinds of readers in one list ----------
create or replace function public.srv_mail_state() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', s.mailing, 'known', (select coalesce(jsonb_agg(item), '[]') from app.sent), 'last', (select max(at) from app.sent where state in ('sent', 'sending')),
    'change', (select coalesce(jsonb_agg(x), '[]') from (select * from (
      select a.id, lower(u.email) email, a.mail_lang lang, a.mail as want, a.mail_state state, a.mail_address old, a.mail_at from public.accounts a join auth.users u on u.id = a.id
        where (a.mail and a.mail_state = 'none') or (not a.mail and a.mail_state <> 'none') or (a.mail_state = 'on' and a.mail_address is distinct from lower(u.email) || ' ' || a.mail_lang) or (a.mail_state = 'full' and a.mail)
      union all select t.id, t.email, t.lang, true, case t.state when 'yes' then 'none' else t.state end, null, t.asked from app.letter t
        where t.state in ('yes', 'full') and not exists (select 1 from public.accounts a join auth.users u on u.id = a.id where a.mail and lower(u.email) = t.email)) y order by mail_at limit 60) x),
    'count', (select count(*) from public.accounts where mail_state = 'on') + (select count(*) from app.letter where state = 'on'),
    'waiting', (select count(*) from public.posts where status in ('held', 'hidden')) + (select count(*) from public.comments where status in ('held', 'hidden')) + (select count(*) from public.reports where open),
    'mods', (select coalesce(jsonb_agg(u.email), '[]') from public.profiles p join auth.users u on u.id = p.id where p.role = 'mod'
      and exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified'))) from app.settings s
$$;
create or replace function public.srv_mail_done(p_id uuid, p_state text, p_address text) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.accounts set mail_state = p_state, mail_address = p_address where id = p_id;
  if not found then update app.letter set state = p_state where id = p_id and p_state in ('on', 'full'); return; end if;
  -- One address, one place on the list: with an account, the account's own switch decides.
  delete from app.letter t using auth.users u where u.id = p_id and t.email = lower(u.email);
end $$;
-- Readers without an account who pressed "unsubscribe": forgotten here at once; `notify` then deletes them at the mail service too.
create function public.srv_letter_left(p_emails text[]) returns setof text language sql security definer set search_path = '' as $$ delete from app.letter where email = any (p_emails) and state = 'on' returning email $$;
create or replace function public.srv_mail_strangers(p_emails text[]) returns setof text language sql stable security definer set search_path = '' as $$
  select e from unnest(p_emails) e where not exists (select 1 from public.accounts a where a.mail_state = 'on' and split_part(a.mail_address, ' ', 1) = e) and not exists (select 1 from app.letter t where t.state in ('yes', 'on') and t.email = e)
$$;

create function app.tidy_letter() returns void language sql security definer set search_path = '' as $$
  delete from app.letter where state = 'asked' and asked < now() - interval '2 days'; update app.letter set key = null, net = null where asked < now() - interval '2 days' and (key is not null or net is not null);
  delete from app.mails where at < now() - interval '2 days' $$;
select cron.schedule('aflaak-tidy-letter', '41 * * * *', 'select app.tidy_letter()');

revoke execute on function public.letter_ask(text, text), public.letter_yes(text), public.srv_letter_left(text[]), app.tidy_letter() from public, anon, authenticated;
grant execute on function public.letter_ask(text, text), public.letter_yes(text) to anon, authenticated;
grant execute on function public.srv_letter_left(text[]) to service_role;
revoke execute on function public.srv_mail_state(), public.srv_mail_done(uuid, text, text), public.srv_mail_strangers(text[]) from public, anon, authenticated;
grant execute on function public.srv_mail_state(), public.srv_mail_done(uuid, text, text), public.srv_mail_strangers(text[]) to service_role;
