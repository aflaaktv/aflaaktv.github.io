-- Anyone can ask for something to be removed, without an account: an intimate picture shared without consent, private details, a copied work, or another reason.
create table app.takedowns (
  id bigint generated always as identity primary key, at timestamptz not null default now(),
  net text,                                    -- a hash with the salt of the day, emptied within two days
  reason text not null check (reason in ('intimate', 'private', 'copyright', 'other')),
  link text not null check (char_length(link) <= 400), post_id bigint, comment_id bigint, member uuid,
  said text not null, name text not null, email text not null,
  hid boolean not null default false,          -- the request itself hid it until someone has looked
  told timestamptz, nudged timestamptz,        -- the letters to the moderators
  closed timestamptz, result text check (result in ('removed', 'kept'))
);
create index on app.takedowns (at); alter table app.takedowns enable row level security; revoke all on app.takedowns from public, anon, authenticated;

create function public.ask_removal(p_link text, p_reason text, p_said text, p_name text, p_email text, p_true boolean) returns bigint language plpgsql security definer set search_path = '' as $$
declare hd jsonb := nullif(current_setting('request.headers', true), '')::jsonb; ip inet; n text; l text := btrim(left(coalesce(p_link, ''), 400)); s text := app.clean(p_said, 2000); w text := app.clean(p_name, 100); m text := lower(btrim(coalesce(p_email, ''))); k text[]; pid bigint; cid bigint; who uuid; did boolean := false; r bigint;
begin
  if p_true is not true or p_reason is null or p_reason not in ('intimate', 'private', 'copyright', 'other') then perform app.fail('bad'); end if;
  if l !~ '^(https?://)?(www\.)?aflaak\.tv/' then perform app.fail('link'); end if;
  if char_length(w) < 2 then perform app.fail('name'); end if;
  if char_length(m) > 200 or m !~ '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>".]{2,}$' then perform app.fail('bad_email'); end if;
  if char_length(s) < 10 and p_reason <> 'intimate' then perform app.fail('empty'); end if;
  begin ip := (hd ->> 'cf-connecting-ip')::inet; exception when others then ip := null; end;
  if ip is null then perform app.fail('try_again'); end if;
  insert into app.salts (day) values (current_date) on conflict do nothing;
  n := encode(extensions.digest((select salt from app.salts where day = current_date) || 'ask:' || host(case when family(ip) = 6 then network(set_masklen(ip, 64)) else ip end), 'sha256'), 'hex');
  perform pg_advisory_xact_lock(hashtextextended('takedowns', 16));
  -- Five a day for one network, and two hundred for everybody together, so that nobody fills the table.
  if (select count(*) from app.takedowns t where t.net = n and t.at > now() - interval '1 day') >= 5 or (select count(*) from app.takedowns t where t.at > now() - interval '1 day') >= 200 then perform app.fail('slow_down'); end if;
  if exists (select 1 from app.takedowns t where t.net = n and t.link = l and t.reason = p_reason and t.closed is null) then perform app.fail('twice'); end if;
  -- What the address points to: a comment (#c12), a post (/community/p/12/ or #/p/12) or a member (#/u/name). Any other address waits for a person to read it.
  k := regexp_match(l, '#c([0-9]{1,15})$'); if k is not null then select c.id, c.author into cid, who from public.comments c where c.id = k[1]::bigint; end if;
  if cid is null then k := regexp_match(l, '/p/([0-9]{1,15})(?:[/?#]|$)'); if k is not null then select p.id, p.author into pid, who from public.posts p where p.id = k[1]::bigint; end if; end if;
  if cid is null and pid is null then k := regexp_match(l, '#/u/([A-Za-z0-9_]{3,20})$'); if k is not null then select a.id into who from public.profiles a where a.handle = lower(k[1]); end if; end if;
  -- An intimate picture goes out of sight at once and until a person has looked: not what a moderator has cleared before, not the team's own posts, and at most ten times a day by requests alone.
  if p_reason = 'intimate' and who is not null and not exists (select 1 from public.profiles q where q.id = who and q.role = 'mod') and (select count(*) from app.takedowns t where t.hid and t.at > now() - interval '1 day') < 10 then
    if pid is not null then update public.posts x set status = 'hidden' where x.id = pid and x.status = 'live' and not x.cleared; did := found;
    elsif cid is not null then update public.comments x set status = 'hidden' where x.id = cid and x.status = 'live' and not x.cleared; did := found;
    else update public.photos f set want = 'held' from public.profiles a where a.id = who and f.id = a.avatar and f.want = 'live'; did := found; end if;
  end if;
  insert into app.takedowns (net, reason, link, post_id, comment_id, member, said, name, email, hid) values (n, p_reason, l, pid, cid, who, s, w, m, did) returning id into r;
  if did then insert into public.modlog (action, target, reason) values ('hide', coalesce('post:' || pid, 'comment:' || cid, 'avatar:' || who), 'request ' || r); end if;
  perform app.call('notify', '{"only":"removal"}');   -- moves the photos out of the public place and writes to the moderators, now
  return r;
end $$;

-- The decision on a request, from the server only: 'removed' takes the thing away and tells its author, 'kept' lets it show again.
create function app.settle_removal(p_id bigint, p_result text, p_why text default '') returns text language plpgsql security definer set search_path = '' as $$
declare t app.takedowns;
begin
  select * into t from app.takedowns where id = p_id and closed is null for update; if t.id is null then return 'no such open request'; end if;
  if p_result not in ('removed', 'kept') then return 'removed or kept'; end if;
  if t.post_id is not null then
    if p_result = 'removed' then update public.posts set status = 'removed' where id = t.post_id; perform app.tell(t.member, 'removed', null, t.post_id, null, p_why); elsif t.hid then update public.posts set status = 'live', cleared = true where id = t.post_id and status = 'hidden'; end if;
  elsif t.comment_id is not null then
    if p_result = 'removed' then update public.comments set status = 'removed' where id = t.comment_id; perform app.tell(t.member, 'removed', null, (select c.post_id from public.comments c where c.id = t.comment_id), t.comment_id, p_why); elsif t.hid then update public.comments set status = 'live', cleared = true where id = t.comment_id and status = 'hidden'; end if;
  elsif t.member is not null and t.hid then
    update public.photos f set want = case when p_result = 'removed' then 'gone' else 'live' end from public.profiles a where a.id = t.member and f.id = a.avatar and f.want = 'held'; if p_result = 'removed' then update public.profiles set avatar = null where id = t.member; end if;
  end if;
  update app.takedowns set closed = now(), result = p_result where id = t.id;
  insert into public.modlog (action, target, reason) values (case p_result when 'removed' then 'remove' else 'approve' end, coalesce('post:' || t.post_id, 'comment:' || t.comment_id, 'request:' || t.id), 'request ' || t.id);
  perform app.call('notify', '{"only":"photos"}'); return 'done';
end $$;

-- For the function `notify`: requests nobody has been told of, and once more those still open after a day. A letter that could not go is tried again ten minutes later.
create function public.srv_removals() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('to', (select coalesce(jsonb_agg(distinct lower(u.email)), '[]') from public.profiles p join auth.users u on u.id = p.id where p.role = 'mod'),
    'list', (select coalesce(jsonb_agg(x), '[]') from (select t.id, t.reason, t.link, t.said, t.name, t.email, t.hid, t.at, t.told is not null again from app.takedowns t where t.closed is null and (t.told is null or (t.nudged is null and t.at < now() - interval '1 day')) order by t.id limit 10) x))
$$;
create function public.srv_removal_told(p_id bigint) returns void language sql security definer set search_path = '' as $$ update app.takedowns set nudged = case when told is null then null else now() end, told = coalesce(told, now()) where id = p_id $$;
create function app.tidy_removals() returns void language sql security definer set search_path = '' as $$
  update app.takedowns set net = null where net is not null and at < now() - interval '1 day';
  delete from app.takedowns where closed < now() - interval '180 days';
$$;
select cron.schedule('aflaak-removals', '27 3 * * *', 'select app.tidy_removals()');
revoke execute on function public.ask_removal(text, text, text, text, text, boolean), app.settle_removal(bigint, text, text), public.srv_removals(), public.srv_removal_told(bigint), app.tidy_removals() from public, anon, authenticated;
grant execute on function public.ask_removal(text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.srv_removals(), public.srv_removal_told(bigint) to service_role;
