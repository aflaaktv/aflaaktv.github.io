-- The number of our account at the translation service. It is no key, but it stays out of the public repository all the same.
alter table app.settings add column tr_account text not null default '';
create function public.srv_tr_account() returns text language sql stable security definer set search_path = '' as $$ select tr_account from app.settings $$;
revoke execute on function public.srv_tr_account() from public, anon, authenticated;
grant execute on function public.srv_tr_account() to service_role;
notify pgrst, 'reload schema';
