-- One question with two to four answers, under a post, on a page, or on both. The visitor votes and then sees the real shares, with our rating of the evidence and its source.
-- What is kept is a number for each answer. Nothing here says who voted, or how: no name, no address, no account.
alter table app.settings
  add column voting boolean not null default true,      -- the switch for all votes
  add column vote_free boolean not null default true;   -- true: no account is needed and a device votes once. false: only members vote, once each.
create table public.polls (
  id bigint generated always as identity primary key,
  name text not null unique check (name ~ '^[a-z0-9-]{2,60}$'),
  post_id bigint unique references public.posts (id) on delete cascade,
  page text unique check (page ~ '^(films|news|articles)/[a-z0-9-]{1,90}$'),
  answers int not null check (answers between 2 and 4),
  say jsonb not null check (say ? 'en' and jsonb_typeof(say) = 'object'),   -- for each language: q the question, a the answers, f the lines on the evidence as [claim, why]
  facts jsonb not null default '[]' check (jsonb_typeof(facts) = 'array'),  -- for each of those lines: n the rating 0 to 4, by the name of the source, url its address
  made_at timestamptz not null default now(),
  check (num_nonnulls(post_id, page) >= 1)
);
create table public.tallies (poll bigint primary key references public.polls (id) on delete cascade, n bigint[] not null);
create table app.voters (poll bigint not null references public.polls (id) on delete cascade, h bytea not null, primary key (poll, h)); -- used only while an account is needed: a scrambled code that says that a member voted, never what
alter table public.polls enable row level security;
alter table public.tallies enable row level security;
alter table app.voters enable row level security;
create policy see on public.polls for select to anon, authenticated using (page is not null or app.can_see_post(post_id));
create policy see on public.tallies for select to anon, authenticated using (exists (select 1 from public.polls p where p.id = poll));
revoke all on public.polls, public.tallies, app.voters from public, anon, authenticated;
grant select on public.polls, public.tallies to anon, authenticated;
-- Every language says the same things in the same number.
create function app.check_poll() returns trigger language plpgsql set search_path = '' as $$
declare l text; x jsonb;
begin
  for l, x in select * from jsonb_each(new.say) loop
    if coalesce(char_length(x ->> 'q'), 0) not between 5 and 200 or jsonb_array_length(x -> 'a') <> new.answers or jsonb_array_length(coalesce(x -> 'f', '[]')) <> jsonb_array_length(new.facts)
      or exists (select 1 from jsonb_array_elements_text(x -> 'a') y where char_length(y) not between 1 and 120) then raise exception 'poll %: the texts in % are not complete', new.name, l; end if;
  end loop;
  if exists (select 1 from jsonb_array_elements(new.facts) f where (f ->> 'n')::int not between 0 and 4 or f ->> 'url' !~ '^https://' or coalesce(f ->> 'by', '') = '') then raise exception 'poll %: a line on the evidence has no rating or source', new.name; end if;
  return new;
end $$;
create trigger complete before insert or update on public.polls for each row execute function app.check_poll();
create function app.count_poll() returns trigger language plpgsql security definer set search_path = '' as $$ begin insert into public.tallies (poll, n) values (new.id, array_fill(0::bigint, array[new.answers])); return null; end $$;
create trigger counted after insert on public.polls for each row execute function app.count_poll();
-- The network a request comes from, for the daily codes in app.seen (gone the next day). Null: the request has no address, or a program that says what it is sent it.
create function app.net_of() returns text language plpgsql stable set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ua text := left(coalesce(hd ->> 'user-agent', ''), 300); ip inet;
begin
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is null or ua !~ '^Mozilla/' or ua ~* 'bot|crawl|spider|slurp|preview|lighthouse|headless|python|curl|wget' then return null; end if;
  return host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end);
end $$;
-- How often a thing happened today, up to a limit. True while it is within the limit.
create function app.within(what text, most int) returns boolean language plpgsql security definer set search_path = '' as $$
declare salt text; k int;
begin
  insert into app.salts (day) values (current_date) on conflict do nothing; select s.salt into salt from app.salts s where s.day = current_date;
  insert into app.seen as s (h) values (extensions.digest(salt || what, 'sha256')) on conflict (h) do update set n = s.n + 1 returning s.n into k; return k <= most;
end $$;
-- One vote. p_code is a number that the visitor's device made up for this one question: an answer that was lost on the way can be sent again and still counts once.
create function public.vote(p_poll bigint, p_choice int, p_code text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o app.settings; p public.polls; net text; mine boolean := true; r bigint[]; k int; me public.profiles;
begin
  select * into o from app.settings; if not o.voting then perform app.fail('closed'); end if;
  select * into p from public.polls where id = p_poll and (page is not null or exists (select 1 from public.posts x where x.id = post_id and x.status = 'live')); if p.id is null then perform app.fail('gone'); end if;
  if p_choice is null or p_choice not between 1 and p.answers then perform app.fail('bad'); end if;
  if o.vote_free then
    if coalesce(p_code, '') !~ '^[0-9a-f]{32}$' then perform app.fail('bad'); end if;
    net := app.net_of(); if net is null then perform app.fail('try_again'); end if;
    if not app.within('vote:' || p.id || ':' || p_code, 1) then mine := false;
    -- A phone company puts many people behind one address: one network adds at most 60 votes to a question and 300 to all of them in a day.
    elsif not app.within('votes:' || net || ':' || p.id, 60) or not app.within('votes:' || net, 300) then perform app.fail('slow_down'); end if;
  else
    me := app.me(); insert into app.voters (poll, h) values (p.id, extensions.digest(p.id || ':' || me.id, 'sha256')) on conflict do nothing; get diagnostics k = row_count; mine := k = 1;
  end if;
  if mine then update public.tallies set n[p_choice] = n[p_choice] + 1 where poll = p.id returning n into r; else select n into r from public.tallies where poll = p.id; end if;
  return jsonb_build_object('n', r, 'counted', mine);
end $$;
revoke all on function app.check_poll(), app.count_poll(), app.net_of(), app.within(text, int) from public, anon, authenticated;
revoke all on function public.vote(bigint, int, text) from public;
grant execute on function public.vote(bigint, int, text) to anon, authenticated;
