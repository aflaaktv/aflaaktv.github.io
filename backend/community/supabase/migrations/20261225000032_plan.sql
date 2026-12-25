-- What the team puts up at a set time: the question of the week, and the discussion of a film at the minute the film is out. Each row was approved before it came here; the database only keeps the time.
create table app.plan (
  id bigint generated always as identity primary key,
  at timestamptz not null,
  sort text not null check (sort in ('film', 'week')),
  post_id bigint references public.posts (id) on delete set null, -- a discussion that is up already is only pinned; empty: a new one is made, and its number is written here
  topic text check (topic in ('arch', 'civ', 'sci', 'odd')), title text, body text,
  said jsonb not null default '{}',  -- translations: {"ar": {"t": title, "b": body}}
  poll jsonb,                        -- the vote under it: name, answers, say, facts, and page for a film
  done timestamptz, note text not null default '',
  check (post_id is not null or done is not null or (topic is not null and char_length(title) >= 5 and char_length(body) >= 2))
);
alter table app.plan enable row level security;
revoke all on app.plan from public, anon, authenticated;
-- Of each sort only the newest is pinned: one film and one question of the week at most.
create function app.put_up() returns int language plpgsql security definer set search_path = '' as $$
declare x app.plan; pid bigint; team uuid := (select id from public.profiles where handle = 'aflaak' and role = 'mod'); k int := 0;
begin
  for x in select * from app.plan where done is null and note = '' and at <= now() order by at, id for update skip locked loop
    begin
      pid := x.post_id;
      if pid is null then
        perform set_config('request.jwt.claims', jsonb_build_object('sub', team, 'aal', 'aal1')::text, true);
        pid := (public.add_post('talk', x.topic, x.title, x.body, '{}', 'en') ->> 'id')::bigint;
        perform set_config('request.jwt.claims', '', true);
        insert into public.translations (post_id, lang, src, title, body, maker) select pid, l, 'en', v ->> 't', v ->> 'b', case when l = 'ar' then 'checked' else 'machine' end from jsonb_each(x.said) y (l, v);
      end if;
      if x.poll is not null then insert into public.polls (name, post_id, page, answers, say, facts) values (x.poll ->> 'name', pid, x.poll ->> 'page', (x.poll ->> 'answers')::int, x.poll -> 'say', coalesce(x.poll -> 'facts', '[]')); end if;
      update public.posts set pinned = false where pinned and id in (select post_id from app.plan where done is not null and sort = x.sort) and id <> pid;
      update public.posts set pinned = true where id = pid and status = 'live';
      update app.plan set done = now(), post_id = pid where id = x.id; k := k + 1;
    exception when others then update app.plan set note = left(sqlerrm, 300) where id = x.id; -- stays down, and says why; clear the note to try again
    end;
  end loop;
  return k;
end $$;
revoke all on function app.put_up() from public, anon, authenticated;
select cron.schedule('aflaak-plan', '*/5 * * * *', 'select app.put_up()');
