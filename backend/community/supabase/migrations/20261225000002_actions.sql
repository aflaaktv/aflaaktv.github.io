-- AFLAAK community: everything a member, a moderator or the server can DO.
-- Each function runs with the owner's rights, so each one checks the caller itself. Errors are short codes that the page translates.

-- ---------- helpers (not reachable from outside) ----------
create function app.fail(code text) returns void language plpgsql set search_path = '' as $$ begin raise exception using errcode = 'P0001', message = code; end $$;

-- The member who is asking, or an error. Also keeps two requests of one member from racing each other past a limit.
create function app.me() returns public.profiles language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  if auth.uid() is null then perform app.fail('sign_in'); end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 7));
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then perform app.fail('no_profile'); end if;
  if p.suspended_until > now() then perform app.fail('suspended'); end if;
  return p;
end $$;

create function app.limit_to(who uuid, what text, hour int, day int, mark text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from app.hits h where h.member = who and h.kind = what and h.at > now() - interval '1 hour') >= hour
  or (select count(*) from app.hits h where h.member = who and h.kind = what and h.at > now() - interval '1 day') >= day then perform app.fail('slow_down'); end if;
  if mark is not null and exists (select 1 from app.hits h where h.member = who and h.kind = what and h.mark = limit_to.mark and h.at > now() - interval '1 day') then perform app.fail('twice'); end if;
  insert into app.hits (member, kind, mark) values (who, what, mark);
end $$;

-- Text as it is stored: no control characters, no characters that reverse or hide text, no walls of empty lines.
create function app.clean(t text, longest int, lines boolean default true) returns text language plpgsql immutable set search_path = '' as $$
begin
  t := regexp_replace(coalesce(t, ''), E'\r\n?', E'\n', 'g');
  t := regexp_replace(t, '[\u0001-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u115F\u1160\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\u3164\uFEFF\uFFF9-\uFFFB]', '', 'g');
  t := regexp_replace(t, '([\u0300-\u036F\u0489]{3})[\u0300-\u036F\u0489]+', '\1', 'g');
  if not lines then t := regexp_replace(t, '\s+', ' ', 'g'); end if;
  t := btrim(regexp_replace(t, E'(\\s*\n){3,}', E'\n\n', 'g'), E' \n\t');
  if char_length(t) > longest then perform app.fail('too_long'); end if;
  return t;
end $$;
create function app.has_link(t text) returns boolean language sql immutable set search_path = '' as $$
  select t ~* '(https?:|www\.|[a-z0-9-]+\.(com|net|org|info|biz|xyz|top|site|online|shop|store|club|live|link|click|me|io|co|ru|cn|tk|ml|ga|cf|gq|tv|app|dev|ly|gl|cc|vip|win|bet|casino)\M|t\.me/|@[a-z0-9-]+\.[a-z]{2,})'
$$;
create function app.norm(t text) returns text language sql immutable set search_path = '' as $$
  select translate(regexp_replace(lower(coalesce(t, '')), '[\u0640\u064B-\u0652\u0670]', '', 'g'), 'أإآٱىةؤئ', 'اااايهوي')
$$;
create function app.has_blocked_word(t text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app.settings s, unnest(s.blocked_words) w where w <> '' and position(app.norm(w) in app.norm(t)) > 0)
$$;
-- Does this go live at once, or wait for a moderator? Normally at once, new members and photos included; only the words on the moderator's list wait.
-- The moderator can turn on more: 'new' (first contribution, then photos and links until three were approved), 'photos' (that, and every photo), 'all'.
create function app.gate(p public.profiles, t text, photos int) returns text language plpgsql stable security definer set search_path = '' as $$
declare s app.settings;
begin
  if p.role = 'mod' then return 'live'; end if;
  select * into s from app.settings;
  if s.review = 'all' or app.has_blocked_word(t) then return 'held'; end if;
  if s.review = 'off' then return 'live'; end if;
  if p.approved < 1 then return 'held'; end if;
  if p.approved < 3 and (photos > 0 or app.has_link(t)) then return 'held'; end if;
  if s.review = 'photos' and photos > 0 then return 'held'; end if;
  return 'live';
end $$;
-- From the first contribution that everyone can read, the member's own page can be read too.
create function app.shown(who uuid) returns void language sql security definer set search_path = '' as $$ update public.profiles set approved = 1 where id = who and approved < 1 $$;
-- Whose reports can hide something: a member of more than a day who has taken part, is not suspended, and whose reports are not refused again and again.
create function app.counts(who uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = who and p.approved > 0 and p.created_at < now() - interval '1 day' and (p.suspended_until is null or p.suspended_until < now()))
    and (select count(*) from public.reports r where r.reporter = who and r.refused and r.created_at > now() - interval '30 days') < 3
$$;
create function app.tell(who uuid, what text, by_whom uuid, pid bigint, cid bigint, n text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if who is null or who = by_whom then return; end if;
  if by_whom is not null and exists (select 1 from public.blocks b where b.blocker = who and b.blocked = by_whom) then return; end if;
  if what in ('like', 'follow') and exists (select 1 from public.notices x where x.member = who and x.kind = what and x.actor = by_whom and x.post_id is not distinct from pid and x.comment_id is not distinct from cid) then return; end if;
  insert into public.notices (member, kind, actor, post_id, comment_id, note) values (who, what, by_whom, pid, cid, n);
end $$;
create function app.check_open() returns void language plpgsql stable security definer set search_path = '' as $$ begin if not (select writing from app.settings) and not app.is_mod() then perform app.fail('closed'); end if; end $$;

-- Counters and search words follow the rows by themselves.
create function app.on_post() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'DELETE' then new.words := to_tsvector('simple', app.norm(new.title || ' ' || new.body)); return new; end if; return old;
end $$;
create trigger words before insert or update of title, body on public.posts for each row execute function app.on_post();
create function app.after_post() returns trigger language plpgsql security definer set search_path = '' as $$
declare who uuid := coalesce(new.author, old.author);
begin
  update public.profiles set posts = (select count(*) from public.posts where author = who and status = 'live') where id = who;
  if tg_op = 'UPDATE' and new.status <> old.status then update public.photos set want = case new.status when 'live' then 'live' when 'removed' then 'gone' else 'held' end where post_id = new.id; end if;
  return null;
end $$;
create trigger counts after insert or delete or update of status on public.posts for each row execute function app.after_post();
create function app.before_post_gone() returns trigger language plpgsql security definer set search_path = '' as $$ begin update public.photos set want = 'gone' where post_id = old.id; return old; end $$;
create trigger photos_go before delete on public.posts for each row execute function app.before_post_gone();
create function app.after_comment() returns trigger language plpgsql security definer set search_path = '' as $$
declare pid bigint := coalesce(new.post_id, old.post_id);
begin
  if pid is not null then update public.posts set replies = (select count(*) from public.comments where post_id = pid and status = 'live'), last_at = greatest(created_at, coalesce((select max(created_at) from public.comments where post_id = pid and status = 'live'), created_at)) where id = pid; end if;
  return null;
end $$;
create trigger counts after insert or delete or update of status on public.comments for each row execute function app.after_comment();
create function app.after_like() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.post_id, old.post_id) is not null then update public.posts p set likes = (select count(*) from public.likes where post_id = p.id) where p.id = coalesce(new.post_id, old.post_id);
  else update public.comments c set likes = (select count(*) from public.likes where comment_id = c.id) where c.id = coalesce(new.comment_id, old.comment_id); end if;
  return null;
end $$;
create trigger counts after insert or delete on public.likes for each row execute function app.after_like();
create function app.after_follow() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles p set followers = (select count(*) from public.follows where followed = p.id), following = (select count(*) from public.follows where follower = p.id) where p.id in (coalesce(new.follower, old.follower), coalesce(new.followed, old.followed));
  return null;
end $$;
create trigger counts after insert or delete on public.follows for each row execute function app.after_follow();

-- ---------- signing up ----------
-- Supabase Auth calls this before it creates an account.
create function app.before_signup(event jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s app.settings; mail text := lower(event -> 'user' ->> 'email'); pow jsonb := event -> 'user' -> 'user_metadata' -> 'pow'; ip inet; n text; h bytea; bits int; i int; at_ms numeric;
begin
  select * into s from app.settings;
  if not s.signups then return '{"error":{"http_code":403,"message":"signups_closed"}}'; end if;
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

create function app.reserved(h text) returns boolean language sql immutable set search_path = '' as $$
  select lower(h) = any (array['admin','administrator','root','system','support','help','security','moderator','mod','mods','team','staff','official','info','contact','news','community','rules','privacy','terms','null','undefined','anonymous','deleted','everyone','all','me','you']) or lower(h) ~ 'afl[a4]+k'
$$;
create function app.pretends(n text) returns boolean language sql immutable set search_path = '' as $$ select app.norm(n) ~ '(افلاك|afl[a4]+k|moderator|\madmin|official|مشرف|الاداره|فريق الموقع)' $$;
create function public.handle_free(h text) returns boolean language sql stable security definer set search_path = '' as $$
  select lower(h) ~ '^[a-z0-9_]{3,20}$' and not app.reserved(h) and not exists (select 1 from public.profiles where handle = lower(h))
$$;
-- After the address is confirmed: the member chooses a name, states the age and accepts the rules. Nothing can be written without this.
create function public.join_community(p_handle text, p_name text, p_adult boolean, p_terms text, p_mail boolean, p_lang text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); nm text;
begin
  if u is null or not exists (select 1 from auth.users where id = u and email_confirmed_at is not null) then perform app.fail('sign_in'); end if;
  if exists (select 1 from public.profiles where id = u) then perform app.fail('already'); end if;
  if p_adult is not true then perform app.fail('age'); end if;
  if p_terms is distinct from (select terms from app.settings) then perform app.fail('terms'); end if;
  nm := app.clean(p_name, 40, false);
  if char_length(nm) < 2 then perform app.fail('name'); end if;
  if app.pretends(nm) or app.has_link(nm) or app.has_blocked_word(nm || ' ' || p_handle) then perform app.fail('name_taken'); end if;
  if not public.handle_free(p_handle) then perform app.fail('handle'); end if;
  begin insert into public.profiles (id, handle, name) values (u, lower(p_handle), nm); exception when unique_violation then perform app.fail('handle'); end;
  insert into public.accounts (id, terms, mail, mail_at, mail_lang) values (u, p_terms, p_mail is true, case when p_mail then now() end, case when p_lang = 'ar' then 'ar' else 'en' end);
end $$;

-- ---------- a member's own things ----------
create function public.save_profile(p_name text, p_bio text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); nm text := app.clean(p_name, 40, false); b text := app.clean(p_bio, 300);
begin
  perform app.limit_to(p.id, 'profile', 10, 20);
  if char_length(nm) < 2 then perform app.fail('name'); end if;
  if p.role <> 'mod' and (app.pretends(nm) or app.has_link(nm)) then perform app.fail('name_taken'); end if;
  if p.role <> 'mod' and (app.has_link(b) or app.has_blocked_word(nm || ' ' || b)) then perform app.fail('no_links'); end if;
  update public.profiles set name = nm, bio = b where id = p.id;
end $$;
create function public.set_mail(p_on boolean, p_lang text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then perform app.fail('sign_in'); end if;
  update public.accounts set mail = p_on is true, mail_at = now(), mail_lang = case when p_lang = 'ar' then 'ar' else 'en' end where id = auth.uid();
end $$;
create function public.set_avatar(p_photo uuid) returns text language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); st text;
begin
  if p_photo is not null and not exists (select 1 from public.photos where id = p_photo and owner = p.id and kind = 'avatar' and want <> 'gone') then perform app.fail('photo'); end if;
  update public.photos set want = 'gone' where owner = p.id and kind = 'avatar' and id is distinct from p_photo;
  update public.profiles set avatar = p_photo where id = p.id;
  st := app.gate(p, '', 1);
  if p_photo is not null then update public.photos set want = st where id = p_photo; end if;
  return st;
end $$;
-- Everything we hold about the caller, for download.
create function public.my_data() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email', (select email from auth.users where id = auth.uid()), 'profile', (select to_jsonb(p) from public.profiles p where id = auth.uid()), 'account', (select to_jsonb(a) from public.accounts a where id = auth.uid()),
    'posts', (select coalesce(jsonb_agg(to_jsonb(p) - 'words'), '[]') from public.posts p where author = auth.uid()), 'comments', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.comments c where author = auth.uid()),
    'photos', (select coalesce(jsonb_agg(to_jsonb(f)), '[]') from public.photos f where owner = auth.uid()), 'likes', (select coalesce(jsonb_agg(to_jsonb(l)), '[]') from public.likes l where member = auth.uid()),
    'following', (select coalesce(jsonb_agg(p.handle), '[]') from public.follows f join public.profiles p on p.id = f.followed where follower = auth.uid()), 'blocked', (select coalesce(jsonb_agg(p.handle), '[]') from public.blocks b join public.profiles p on p.id = b.blocked where blocker = auth.uid()),
    'reports', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.reports r where reporter = auth.uid())) where auth.uid() is not null
$$;

-- ---------- posts and comments ----------
create function public.add_post(p_kind text, p_topic text, p_title text, p_body text, p_photos uuid[], p_lang text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); t text := app.clean(p_title, 140, false); b text := app.clean(p_body, 5000); n int := coalesce(array_length(p_photos, 1), 0); st text; pid bigint; fresh boolean := p.approved < 3;
begin
  perform app.check_open();
  if p_kind not in ('post', 'talk') or p_topic not in ('arch', 'civ', 'sci', 'odd') or p_kind is null or p_topic is null then perform app.fail('bad'); end if;
  if p_kind = 'talk' and char_length(t) < 5 then perform app.fail('title'); end if;
  if char_length(b) < 2 and n = 0 then perform app.fail('empty'); end if;
  if n > 4 or (select count(distinct x) from unnest(p_photos) x) <> n then perform app.fail('photo'); end if;
  if n > 0 and (select count(*) from public.photos f where f.id = any (p_photos) and f.owner = p.id and f.kind = 'post' and f.post_id is null and f.want = 'held') <> n then perform app.fail('photo'); end if;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'post', case when fresh then 3 else 8 end, case when fresh then 6 else 25 end, nullif(md5(app.norm(t || b)), md5(''))); end if;
  st := app.gate(p, t || ' ' || b, n);
  insert into public.posts (author, kind, topic, title, body, lang, status) values (p.id, p_kind, p_topic, case when p_kind = 'talk' then t else '' end, b, case when p_lang ~ '^[a-zA-Z-]{2,8}$' then p_lang else 'en' end, st) returning id into pid;
  if n > 0 then update public.photos f set post_id = pid, place = array_position(p_photos, f.id), want = case st when 'live' then 'live' else 'held' end where f.id = any (p_photos); end if;
  if st = 'live' then perform app.shown(p.id); end if;
  return jsonb_build_object('id', pid, 'status', st);
end $$;
create function public.edit_post(p_id bigint, p_title text, p_body text) returns text language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); x public.posts; t text := app.clean(p_title, 140, false); b text := app.clean(p_body, 5000); st text; n int;
begin
  perform app.check_open();
  select * into x from public.posts where id = p_id and author = p.id for update;
  if x.id is null or x.status in ('hidden', 'removed') or x.locked then perform app.fail('gone'); end if;
  if x.kind = 'talk' and char_length(t) < 5 then perform app.fail('title'); end if;
  n := (select count(*) from public.photos where post_id = x.id and want <> 'gone');
  if char_length(b) < 2 and n = 0 then perform app.fail('empty'); end if;
  perform app.limit_to(p.id, 'edit', 20, 60);
  st := case when x.status = 'held' then 'held' else app.gate(p, t || ' ' || b, n) end;
  update public.posts set title = case when x.kind = 'talk' then t else '' end, body = b, status = st, cleared = false, edited_at = now() where id = x.id;
  return st;
end $$;
create function public.delete_post(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then perform app.fail('sign_in'); end if;
  delete from public.posts where id = p_id and author = auth.uid() and status <> 'removed';
  if not found then perform app.fail('gone'); end if;
end $$;
create function public.add_comment(p_post bigint, p_page text, p_parent bigint, p_body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); b text := app.clean(p_body, 2000); x public.posts; par public.comments; st text; cid bigint; fresh boolean := p.approved < 3;
begin
  perform app.check_open();
  if char_length(b) < 2 then perform app.fail('empty'); end if;
  if (p_post is null) = (p_page is null) then perform app.fail('bad'); end if;
  if p_page is not null and p_page !~ '^(films|news|articles)/[a-z0-9-]{1,90}$' then perform app.fail('bad'); end if;
  if p_post is not null then
    select * into x from public.posts where id = p_post;
    if x.id is null or x.status <> 'live' then perform app.fail('gone'); end if;
    if x.locked and p.role <> 'mod' then perform app.fail('locked'); end if;
    if exists (select 1 from public.blocks where blocker = x.author and blocked = p.id) then perform app.fail('blocked'); end if;
  end if;
  if p_parent is not null then
    select * into par from public.comments where id = p_parent;
    if par.id is null or par.status <> 'live' or par.post_id is distinct from p_post or par.page is distinct from p_page then perform app.fail('gone'); end if;
    if exists (select 1 from public.blocks where blocker = par.author and blocked = p.id) then perform app.fail('blocked'); end if;
  end if;
  if p.role <> 'mod' then perform app.limit_to(p.id, 'comment', case when fresh then 8 else 30 end, case when fresh then 20 else 120 end, md5(app.norm(b) || coalesce(p_post::text, p_page))); end if;
  st := app.gate(p, b, 0);
  insert into public.comments (author, post_id, page, parent, body, status) values (p.id, p_post, p_page, coalesce(par.parent, par.id), b, st) returning id into cid;
  if st = 'live' then perform app.shown(p.id); perform app.announce(cid); end if;
  return jsonb_build_object('id', cid, 'status', st);
end $$;
create function app.announce(cid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare c public.comments; up uuid; pa uuid;
begin
  select * into c from public.comments where id = cid;
  select author into up from public.comments where id = c.parent; select author into pa from public.posts where id = c.post_id;
  perform app.tell(up, 'reply', c.author, c.post_id, c.id);
  if pa is distinct from up then perform app.tell(pa, 'comment', c.author, c.post_id, c.id); end if;
end $$;
create function public.delete_comment(p_id bigint) returns void language plpgsql security definer set search_path = '' as $$
declare c public.comments;
begin
  if auth.uid() is null then perform app.fail('sign_in'); end if;
  select * into c from public.comments where id = p_id and author = auth.uid() and status not in ('removed', 'gone') for update;
  if c.id is null then perform app.fail('gone'); end if;
  -- Answers to it stay readable: the comment itself is emptied and no longer tied to anyone.
  if exists (select 1 from public.comments where parent = c.id) then update public.comments set author = null, body = '', status = 'gone' where id = c.id; delete from public.likes where comment_id = c.id;
  else delete from public.comments where id = c.id; end if;
end $$;
create function public.set_like(p_post bigint, p_comment bigint, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); who uuid; pid bigint := p_post;
begin
  if (p_post is null) = (p_comment is null) then perform app.fail('bad'); end if;
  if p_on is not true then delete from public.likes where member = p.id and post_id is not distinct from p_post and comment_id is not distinct from p_comment; return; end if;
  if p_post is not null then select author into who from public.posts where id = p_post and status = 'live';
  else select c.author, c.post_id into who, pid from public.comments c where c.id = p_comment and c.status = 'live'; end if;
  if who is null then perform app.fail('gone'); end if;
  if exists (select 1 from public.blocks where blocker = who and blocked = p.id) then perform app.fail('blocked'); end if;
  if exists (select 1 from public.likes where member = p.id and post_id is not distinct from p_post and comment_id is not distinct from p_comment) then return; end if;
  perform app.limit_to(p.id, 'like', 120, 600);
  insert into public.likes (member, post_id, comment_id) values (p.id, p_post, p_comment) on conflict do nothing;
  if p.approved > 0 then perform app.tell(who, 'like', p.id, pid, p_comment); end if;
end $$;

-- ---------- people ----------
create function public.set_follow(p_who uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me();
begin
  if p_on is not true then delete from public.follows where follower = p.id and followed = p_who; return; end if;
  if p_who = p.id or not exists (select 1 from public.profiles where id = p_who and (approved > 0 or role = 'mod')) then perform app.fail('gone'); end if;
  if exists (select 1 from public.blocks where (blocker = p_who and blocked = p.id) or (blocker = p.id and blocked = p_who)) then perform app.fail('blocked'); end if;
  if exists (select 1 from public.follows where follower = p.id and followed = p_who) then return; end if;
  perform app.limit_to(p.id, 'follow', 40, 150);
  insert into public.follows (follower, followed) values (p.id, p_who) on conflict do nothing;
  if p.approved > 0 then perform app.tell(p_who, 'follow', p.id, null, null); end if;
end $$;
create function public.set_block(p_who uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then perform app.fail('sign_in'); end if;
  if p_on is not true then delete from public.blocks where blocker = u and blocked = p_who; return; end if;
  if p_who = u or not exists (select 1 from public.profiles where id = p_who) or not exists (select 1 from public.profiles where id = u) then perform app.fail('gone'); end if;
  if (select count(*) from public.blocks where blocker = u) >= 2000 then perform app.fail('slow_down'); end if;
  insert into public.blocks (blocker, blocked) values (u, p_who) on conflict do nothing;
  delete from public.follows where (follower = u and followed = p_who) or (follower = p_who and followed = u);
  delete from public.notices where member = u and actor = p_who;
end $$;
create function public.report(p_post bigint, p_comment bigint, p_profile uuid, p_reason text, p_note text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.profiles := app.me(); grave boolean := p_reason in ('child', 'sexual'); n int;
begin
  if num_nonnulls(p_post, p_comment, p_profile) <> 1 then perform app.fail('bad'); end if;
  perform app.limit_to(p.id, 'report', 10, 25);
  begin insert into public.reports (reporter, post_id, comment_id, profile_id, reason, note) values (p.id, p_post, p_comment, p_profile, p_reason, app.clean(p_note, 500));
  exception when unique_violation then return; when foreign_key_violation or check_violation then perform app.fail('bad'); end;
  if not (select autohide from app.settings) then return; end if;
  -- It hides until a moderator has looked: after three members whose reports count, or, for the gravest reasons, after one of them (three times a day at most for one member) or any three members.
  -- Once a moderator clears it, reports no longer hide it.
  n := (select count(*) from public.reports r where r.open and app.counts(r.reporter) and r.post_id is not distinct from p_post and r.comment_id is not distinct from p_comment and r.profile_id is not distinct from p_profile);
  if n >= 3 or (grave and app.counts(p.id) and (select count(*) from public.reports r where r.reporter = p.id and r.reason in ('child', 'sexual') and r.created_at > now() - interval '1 day') <= 3)
    or (select count(*) from public.reports r where r.open and r.reason in ('child', 'sexual') and r.post_id is not distinct from p_post and r.comment_id is not distinct from p_comment and r.profile_id is not distinct from p_profile) >= 3 then
    update public.posts x set status = 'hidden' where x.id = p_post and x.status = 'live' and not x.cleared and not exists (select 1 from public.profiles q where q.id = x.author and q.role = 'mod');
    update public.comments x set status = 'hidden' where x.id = p_comment and x.status = 'live' and not x.cleared and not exists (select 1 from public.profiles q where q.id = x.author and q.role = 'mod');
    perform app.call('notify', '{"only":"photos"}');   -- its photos leave the public place now, not in ten minutes
  end if;
end $$;
create function public.read_notices() returns void language sql security definer set search_path = '' as $$ update public.notices set seen = true where member = auth.uid() and not seen $$;

-- ---------- reading in lists (these run with the reader's own rights, so the visibility rules apply) ----------
create function public.find_posts(p_words text) returns setof bigint language sql stable security definer set search_path = '' as $$
  select id from public.posts where status = 'live' and words @@ (select to_tsquery('simple', string_agg(quote_literal(w) || ':*', ' & ')) from (select w from regexp_split_to_table(left(app.norm(p_words), 80), '[^[:alnum:]]+') w where w <> '' limit 6) x) order by created_at desc limit 300
$$;
create function public.feed(p_tab text default 'new', p_topic text default null, p_kind text default null, p_author uuid default null, p_words text default null, p_skip int default 0) returns setof public.posts language sql stable security invoker set search_path = '' as $$
  select p.id, p.author, p.kind, p.topic, p.title, p.body, p.lang, p.status, null::boolean, p.pinned, p.locked, p.likes, p.replies, p.created_at, p.edited_at, p.last_at, null::tsvector
  from public.posts p
  where (p.status = 'live' or (p_author is not null and p.author = p_author))
    and (p_topic is null or p.topic = p_topic) and (p_kind is null or p.kind = p_kind) and (p_author is null or p.author = p_author)
    and (p_tab <> 'following' or p.author in (select app.my_follows()))
    and (p_tab <> 'top' or p.created_at > now() - interval '60 days')
    and (p_words is null or p.id in (select public.find_posts(p_words)))
  order by (case when p_author is null and p_words is null and p_tab in ('new', 'talk') then p.pinned end) desc nulls last,
    case when p_tab = 'top' then p.likes + 2 * p.replies end desc nulls last, case when p_tab = 'talk' then p.last_at else p.created_at end desc
  limit 15 offset least(greatest(p_skip, 0), 3000)
$$;
-- ---------- moderators ----------
create function public.mod_queue() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_mod() then perform app.fail('no'); end if;
  return jsonb_build_object(
    'posts', (select coalesce(jsonb_agg(x), '[]') from (select p.id, p.kind, p.topic, p.title, p.body, p.status, p.created_at, a.id author, a.handle, a.name, a.approved, (select coalesce(jsonb_agg(jsonb_build_object('path', f.path, 'stored', f.stored, 'w', f.w, 'h', f.h) order by f.place), '[]') from public.photos f where f.post_id = p.id and f.want <> 'gone') photos,
        (select coalesce(jsonb_agg(jsonb_build_object('reason', r.reason, 'note', r.note)), '[]') from public.reports r where r.post_id = p.id and r.open) reports
      from public.posts p join public.profiles a on a.id = p.author where p.status in ('held', 'hidden') or exists (select 1 from public.reports r where r.post_id = p.id and r.open) order by p.created_at limit 60) x),
    'comments', (select coalesce(jsonb_agg(x), '[]') from (select c.id, c.post_id, c.page, c.body, c.status, c.created_at, a.id author, a.handle, a.name, a.approved, (select coalesce(jsonb_agg(jsonb_build_object('reason', r.reason, 'note', r.note)), '[]') from public.reports r where r.comment_id = c.id and r.open) reports
      from public.comments c join public.profiles a on a.id = c.author where c.status in ('held', 'hidden') or exists (select 1 from public.reports r where r.comment_id = c.id and r.open) order by c.created_at limit 60) x),
    'avatars', (select coalesce(jsonb_agg(x), '[]') from (select f.id, f.path, f.stored, f.created_at, 'hidden' status, a.id author, a.handle, a.name from public.photos f join public.profiles a on a.avatar = f.id where f.kind = 'avatar' and f.want = 'held' limit 40) x),
    'people', (select coalesce(jsonb_agg(x), '[]') from (select a.id author, a.handle, a.name, a.bio, jsonb_agg(jsonb_build_object('reason', r.reason, 'note', r.note)) reports from public.reports r join public.profiles a on a.id = r.profile_id where r.open group by a.id limit 40) x),
    'numbers', jsonb_build_object('members', (select count(*) from public.profiles), 'posts', (select count(*) from public.posts where status = 'live'), 'comments', (select count(*) from public.comments where status = 'live'), 'photos_mb', (select round(coalesce(sum(bytes), 0) / 1e6) from public.photos), 'database_mb', round(pg_database_size(current_database()) / 1e6), 'subscribers', (select count(*) from public.accounts where mail_state = 'on'), 'waiting_subscribers', (select count(*) from public.accounts where mail_state = 'full'), 'mails_today', (select count(*) from app.mails where at > now() - interval '1 day')),
    'settings', (select to_jsonb(s) - 'one' - 'functions_url' from app.settings s), 'mailings', (select coalesce(jsonb_agg(x), '[]') from (select item, at, state, note from app.sent where state <> 'seen' order by at desc limit 12) x));
end $$;
-- Everything the members put up, newest first, for a look after it has appeared. What waits for a decision is in mod_queue instead.
create function public.mod_recent(p_skip int default 0) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_mod() then perform app.fail('no'); end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]') from (
    select y.*, a.handle, a.name from (
      select 'post' what, p.id::text id, p.author, p.created_at, p.status, p.topic, p.title, p.body, null::bigint post_id, null::text page, (select coalesce(jsonb_agg(jsonb_build_object('path', f.path, 'stored', f.stored, 'w', f.w, 'h', f.h) order by f.place), '[]') from public.photos f where f.post_id = p.id and f.want <> 'gone') photos
        from public.posts p where p.status = 'live' and not exists (select 1 from public.reports r where r.post_id = p.id and r.open)
      union all select 'comment', c.id::text, c.author, c.created_at, c.status, null, null, c.body, c.post_id, c.page, '[]' from public.comments c where c.status = 'live' and not exists (select 1 from public.reports r where r.comment_id = c.id and r.open)
      union all select 'avatar', f.id::text, f.owner, f.created_at, 'live', null, null, null, null, null, jsonb_build_array(jsonb_build_object('path', f.path, 'stored', f.stored, 'w', f.w, 'h', f.h)) from public.photos f join public.profiles q on q.avatar = f.id where f.want = 'live'
    ) y join public.profiles a on a.id = y.author where a.role <> 'mod' order by y.created_at desc offset greatest(p_skip, 0) limit 30) x);
end $$;
-- The one door for a moderator's decisions. Every decision is written to the log and, when something is taken away, the member is told why.
create function public.mod_act(p_what text, p_kind text, p_id text, p_reason text default '') returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); why text := app.clean(p_reason, 300); who uuid; was text; pid bigint; days int;
begin
  if not app.is_mod() then perform app.fail('no'); end if;
  if p_kind = 'post' then
    select author, status into who, was from public.posts where id = p_id::bigint for update; pid := p_id::bigint;
    if who is null then perform app.fail('gone'); end if;
    if p_what = 'approve' then update public.posts set status = 'live', cleared = true where id = pid; if was = 'held' then update public.profiles set approved = approved + 1 where id = who; perform app.tell(who, 'approved', null, pid, null); end if;
    elsif p_what = 'hide' then update public.posts set status = 'hidden' where id = pid and status in ('live', 'held');
    elsif p_what = 'remove' then update public.posts set status = 'removed' where id = pid; perform app.tell(who, 'removed', null, pid, null, why);
    elsif p_what in ('pin', 'unpin') then update public.posts set pinned = p_what = 'pin' where id = pid;
    elsif p_what in ('lock', 'unlock') then update public.posts set locked = p_what = 'lock' where id = pid;
    else perform app.fail('bad'); end if;
    if p_what in ('approve', 'remove') then update public.reports set open = false, refused = p_what = 'approve' where post_id = pid and open; end if;
  elsif p_kind = 'comment' then
    select author, status, post_id into who, was, pid from public.comments where id = p_id::bigint for update;
    if who is null then perform app.fail('gone'); end if;
    if p_what = 'approve' then update public.comments set status = 'live', cleared = true where id = p_id::bigint; if was = 'held' then update public.profiles set approved = approved + 1 where id = who; perform app.tell(who, 'approved', null, pid, p_id::bigint); perform app.announce(p_id::bigint); end if;
    elsif p_what = 'hide' then update public.comments set status = 'hidden' where id = p_id::bigint and status in ('live', 'held');
    elsif p_what = 'remove' then update public.comments set status = 'removed' where id = p_id::bigint; perform app.tell(who, 'removed', null, pid, p_id::bigint, why);
    else perform app.fail('bad'); end if;
    if p_what in ('approve', 'remove') then update public.reports set open = false, refused = p_what = 'approve' where comment_id = p_id::bigint and open; end if;
  elsif p_kind = 'avatar' then
    select owner into who from public.photos where id = p_id::uuid and kind = 'avatar';
    if who is null then perform app.fail('gone'); end if;
    if p_what = 'approve' then update public.photos set want = 'live' where id = p_id::uuid;
    elsif p_what = 'hide' then update public.photos set want = 'held' where id = p_id::uuid and want = 'live';
    elsif p_what = 'remove' then update public.photos set want = 'gone' where id = p_id::uuid; update public.profiles set avatar = null where avatar = p_id::uuid;
    else perform app.fail('bad'); end if;
  elsif p_kind = 'member' then
    who := p_id::uuid;
    if not exists (select 1 from public.profiles where id = who and role <> 'mod') then perform app.fail('gone'); end if;
    if p_what = 'suspend' then
      days := 30; update public.profiles set suspended_until = now() + make_interval(days => days) where id = who; insert into public.notices (member, kind, note) values (who, 'suspended', why);
    elsif p_what = 'ban' then   -- for good, and everything the member wrote goes
      update public.profiles set suspended_until = 'infinity', avatar = null, bio = '' where id = who; update public.posts set status = 'removed' where author = who; update public.comments set status = 'removed' where author = who and status <> 'gone';
      update public.photos set want = 'gone' where owner = who; update public.accounts set mail = false where id = who; insert into public.notices (member, kind, note) values (who, 'suspended', why);
    elsif p_what = 'restore' then update public.profiles set suspended_until = null where id = who;
    elsif p_what = 'dismiss' then null;
    elsif p_what = 'clear_bio' then update public.profiles set bio = '' where id = who;
    else perform app.fail('bad'); end if;
    if p_what <> 'restore' then update public.reports set open = false, refused = p_what = 'dismiss' where profile_id = who and open; end if;
  else perform app.fail('bad'); end if;
  insert into public.modlog (moderator, action, target, reason) values (u, p_what, p_kind || ':' || p_id, why);
  if p_what in ('approve', 'hide', 'remove', 'ban') then perform app.call('notify', '{"only":"photos"}'); end if;
end $$;
create function public.mod_settings(p_signups boolean, p_writing boolean, p_uploads boolean, p_review text, p_autohide boolean, p_mailing boolean, p_words text[]) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_mod() then perform app.fail('no'); end if;
  update app.settings set signups = p_signups, writing = p_writing, uploads = p_uploads, review = p_review, autohide = p_autohide, mailing = p_mailing, blocked_words = (select coalesce(array_agg(btrim(w)), '{}') from (select w from unnest(p_words) w where char_length(btrim(w)) between 2 and 60 limit 500) x) where one;
  insert into public.modlog (moderator, action, target) values (auth.uid(), 'settings', concat_ws(' ', p_signups, p_writing, p_uploads, p_review, p_autohide, p_mailing));
end $$;

-- What the page needs before anyone signs in.
create function public.open_state() returns jsonb language sql stable security definer set search_path = '' as $$ select jsonb_build_object('signups', signups, 'writing', writing, 'uploads', uploads, 'pow', pow_bits, 'terms', terms) from app.settings $$;
create function public.whoami() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('profile', (select jsonb_build_object('id', id, 'handle', handle, 'name', name, 'bio', bio, 'avatar', avatar, 'role', role, 'approved', approved, 'suspended_until', case when suspended_until > now() then case when suspended_until = 'infinity' then 'forever' else suspended_until::text end end) from public.profiles where id = auth.uid()),
    'mail', (select jsonb_build_object('on', mail, 'lang', mail_lang, 'state', mail_state) from public.accounts where id = auth.uid()), 'unseen', (select count(*) from public.notices where member = auth.uid() and not seen), 'mod', app.is_mod()) where auth.uid() is not null
$$;

revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.is_mod(), app.blocked_by_me(uuid), app.my_follows(), app.can_see_post(bigint) to anon, authenticated;
grant execute on function public.handle_free(text), public.open_state(), public.feed(text, text, text, uuid, text, int), public.find_posts(text) to anon, authenticated;
grant execute on function public.join_community(text, text, boolean, text, boolean, text), public.whoami(), public.save_profile(text, text), public.set_mail(boolean, text), public.set_avatar(uuid), public.my_data(),
  public.add_post(text, text, text, text, uuid[], text), public.edit_post(bigint, text, text), public.delete_post(bigint), public.add_comment(bigint, text, bigint, text), public.delete_comment(bigint), public.set_like(bigint, bigint, boolean),
  public.set_follow(uuid, boolean), public.set_block(uuid, boolean), public.report(bigint, bigint, uuid, text, text), public.read_notices(),
  public.mod_queue(), public.mod_recent(int), public.mod_act(text, text, text, text), public.mod_settings(boolean, boolean, boolean, text, boolean, boolean, text[]) to authenticated;
grant usage on schema app to supabase_auth_admin; grant execute on function app.before_signup(jsonb) to supabase_auth_admin;
