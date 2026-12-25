-- The daily reminder leads to the moderation page, so it goes only to moderators who can open that page.
create or replace function public.srv_mail_state() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', s.mailing, 'known', (select coalesce(jsonb_agg(item), '[]') from app.sent),
    'change', (select coalesce(jsonb_agg(x), '[]') from (select a.id, lower(u.email) email, a.mail_lang lang, a.mail as want, a.mail_state state, a.mail_address old, a.mail_at from public.accounts a join auth.users u on u.id = a.id
      where (a.mail and a.mail_state = 'none') or (not a.mail and a.mail_state <> 'none') or (a.mail_state = 'on' and a.mail_address is distinct from lower(u.email) || ' ' || a.mail_lang) or (a.mail_state = 'full' and a.mail) order by a.mail_at limit 60) x),
    'count', (select count(*) from public.accounts where mail_state = 'on'),
    'waiting', (select count(*) from public.posts where status in ('held', 'hidden')) + (select count(*) from public.comments where status in ('held', 'hidden')) + (select count(*) from public.reports where open),
    'mods', (select coalesce(jsonb_agg(u.email), '[]') from public.profiles p join auth.users u on u.id = p.id where p.role = 'mod'
      and exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified'))) from app.settings s
$$;
