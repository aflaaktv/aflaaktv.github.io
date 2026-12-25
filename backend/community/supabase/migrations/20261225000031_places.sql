-- "Guess the Artifact": how a visitor's points compare with those of everyone who played the same day. For each day only this is kept: how many players got 0 points, how many 1, up to 100.
alter table app.settings add column place_from int not null default 20 check (place_from >= 5); -- with fewer players in a day no place is shown
create table app.plays (day int primary key, n int[] not null check (cardinality(n) = 101)); -- n[1] is for 0 points, n[101] for 100
alter table app.plays enable row level security;
revoke all on app.plays from public, anon, authenticated;
-- With p_code the points are added, once; without it the visitor only looks again. The day must be today somewhere in the world.
create function public.place(p_day int, p_points int, p_code text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare first date := date '2026-12-25'; most int; net text; r int[]; players bigint; lower bigint; total bigint; need int := (select place_from from app.settings);
begin
  if p_day is null or p_points is null or p_points not between 0 and 100 or p_day < 1 or p_day > ((now() at time zone 'utc' + interval '14 hours')::date - first) + 1 then perform app.fail('bad'); end if;
  if p_code is not null and p_day >= ((now() at time zone 'utc' - interval '12 hours')::date - first) + 1 then
    if p_code !~ '^[0-9a-f]{32}$' then perform app.fail('bad'); end if; net := app.net_of();
    if net is not null and app.within('play:' || p_day || ':' || p_code, 1) and app.within('plays:' || net || ':' || p_day, 60) then
      insert into app.plays (day, n) values (p_day, array_fill(0, array[101])) on conflict do nothing;
      update app.plays set n[p_points + 1] = n[p_points + 1] + 1 where day = p_day;
    end if;
  end if;
  select n into r from app.plays where day = p_day;
  select coalesce(sum(x), 0), coalesce(sum(x) filter (where i <= p_points), 0), coalesce(sum(x * (i - 1)), 0) into players, lower, total from unnest(r) with ordinality u (x, i);
  if players < need then return jsonb_build_object('players', players, 'need', need); end if;
  -- lower: the players with fewer points. The visitor is one of the players and is not counted among the others.
  return jsonb_build_object('players', players, 'need', need, 'above', floor(100.0 * lower / (players - 1)), 'mean', round(total::numeric / players));
end $$;
revoke all on function public.place(int, int, text) from public;
grant execute on function public.place(int, int, text) to anon, authenticated;
