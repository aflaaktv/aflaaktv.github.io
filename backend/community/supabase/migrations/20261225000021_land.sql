-- The two letters of the country a request comes from, as the network in front of the server says it. The open address of the site uses it to choose the first language. Nothing is stored.
create or replace function public.land() returns text language sql stable security invoker set search_path to '' as $$
  select case when c ~ '^[A-Z]{2}$' then c end from (select upper(coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-ipcountry', '')) c) x
$$;
revoke all on function public.land() from public;
grant execute on function public.land() to anon, authenticated;
