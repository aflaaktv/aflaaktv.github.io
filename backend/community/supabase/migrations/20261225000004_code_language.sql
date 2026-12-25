-- A member who joined with Google has no language in the sign-in record, so a code is written in the language chosen on joining.
create or replace function app.send_code(event jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare mail text := lower(event -> 'user' ->> 'email'); d jsonb := event -> 'email_data'; act text := d ->> 'email_action_type'; to_ text := mail;
begin
  -- Not offered here, and answered in silence: an error would tell a stranger that this address has an account.
  if act in ('magiclink', 'invite') then return '{}'; end if;
  if act not in ('signup', 'recovery', 'reauthentication') then return '{"error":{"http_code":403,"message":"not_offered"}}'; end if;
  perform pg_advisory_xact_lock(9);
  if (select count(*) from app.mails where address = to_ and at > now() - interval '1 day') >= 5 then return case when act = 'recovery' then '{}' else '{"error":{"http_code":429,"message":"mail_limit"}}' end::jsonb; end if;
  if (select count(*) from app.mails where at > now() - interval '1 day') >= (select mails_day from app.settings) then return '{"error":{"http_code":429,"message":"mail_full"}}'; end if;
  insert into app.mails (address) values (to_);
  perform app.call('mail', jsonb_build_object('to', to_, 'act', act, 'code', d ->> 'token', 'lang', case when coalesce((select a.mail_lang from public.accounts a where a.id = (event -> 'user' ->> 'id')::uuid), event -> 'user' -> 'user_metadata' ->> 'lang') = 'ar' then 'ar' else 'en' end));
  return '{}';
end $$;
