-- Accounts by email and password can be switched on their own; accounts by Google go by "signups" alone.
alter table app.settings add column mailway boolean not null default false;
create or replace function app.before_signup(event jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s app.settings; mail text := lower(event -> 'user' ->> 'email'); pow jsonb := event -> 'user' -> 'user_metadata' -> 'pow'; ip inet; n text; h bytea; bits int; i int; at_ms numeric;
begin
  select * into s from app.settings;
  if not s.signups then return '{"error":{"http_code":403,"message":"signups_closed"}}'; end if;
  if not s.mailway and event -> 'user' -> 'app_metadata' ->> 'provider' is distinct from 'google' then return '{"error":{"http_code":403,"message":"signups_closed"}}'; end if;
  if coalesce(mail, '') = '' or char_length(mail) > 200 or char_length(event ->> 'user') > 4000 then return '{"error":{"http_code":400,"message":"bad_email"}}'; end if;
  -- Whoever comes with a Google account was checked by Google already. The provider is written by the sign-in service, not by the visitor.
  if event -> 'user' -> 'app_metadata' ->> 'provider' is distinct from 'google' then
  -- The browser has to show a small piece of work made for this address in the last ten minutes: nothing for a person, a cost for a robot.
  begin at_ms := (pow ->> 't')::numeric; exception when others then at_ms := null; end;
  if at_ms is null or abs(extract(epoch from now()) * 1000 - at_ms) > 600000 or char_length(coalesce(pow ->> 'n', '')) not between 1 and 20 then return '{"error":{"http_code":400,"message":"bad_proof"}}'; end if;
  h := extensions.digest(mail || ':' || (pow ->> 't') || ':' || (pow ->> 'n'), 'sha256'); bits := s.pow_bits;
  for i in 0 .. bits - 1 loop if get_bit(h, (i / 8) * 8 + 7 - i % 8) = 1 then return '{"error":{"http_code":400,"message":"bad_proof"}}'; end if; end loop;
  end if;
  -- A limit per network and day. The address itself is not kept: only a hash with a salt that is thrown away after two days.
  begin ip := (event -> 'metadata' ->> 'ip_address')::inet; exception when others then ip := null; end;
  if ip is not null then
    insert into app.salts (day) values (current_date) on conflict do nothing;
    n := encode(extensions.digest((select salt from app.salts where day = current_date) || host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end), 'sha256'), 'hex');
    perform pg_advisory_xact_lock(hashtextextended(n, 8));
    if (select count(*) from app.signups where net = n) >= s.ip_day then return '{"error":{"http_code":429,"message":"too_many"}}'; end if;
    insert into app.signups (net) values (n);
  end if;
  return '{}';
end $$;
create or replace function public.open_state() returns jsonb language sql stable security definer set search_path = '' as $$ select jsonb_build_object('signups', signups, 'mailway', mailway, 'writing', writing, 'uploads', uploads, 'pow', pow_bits, 'terms', terms) from app.settings $$;
