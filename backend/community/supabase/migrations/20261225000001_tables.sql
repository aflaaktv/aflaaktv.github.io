-- AFLAAK community: tables, visibility rules and grants.
-- Visitors and members can only READ tables, and only the rows and columns opened below.
-- Every write goes through a function in 0002_actions.sql that checks who is asking, how often, and what.
create schema if not exists app;
revoke all on schema app from public;
create extension if not exists pgcrypto with schema extensions;
drop extension if exists pg_graphql;

-- Nothing is open by default, for objects made now or later.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(name) between 2 and 40),
  bio text not null default '' check (char_length(bio) <= 300),
  avatar uuid,
  role text not null default 'member' check (role in ('member', 'mod')),
  approved int not null default 0,
  suspended_until timestamptz,
  followers int not null default 0,
  following int not null default 0,
  posts int not null default 0,
  created_at timestamptz not null default now()
);
-- What only the member (and the server) may know.
create table public.accounts (
  id uuid primary key references public.profiles (id) on delete cascade,
  terms text not null,
  agreed_at timestamptz not null default now(),
  mail boolean not null default false,
  mail_at timestamptz,
  mail_lang text not null default 'en' check (mail_lang in ('en', 'ar')),
  mail_state text not null default 'none' check (mail_state in ('none', 'on', 'full')),
  mail_address text
);
create table public.posts (
  id bigint generated always as identity primary key,
  author uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('post', 'talk')),
  topic text not null check (topic in ('arch', 'civ', 'sci', 'odd')),
  title text not null default '' check (char_length(title) <= 140),
  body text not null default '' check (char_length(body) <= 5000),
  lang text not null default 'en' check (lang ~ '^[a-zA-Z-]{2,8}$'),
  status text not null default 'held' check (status in ('live', 'held', 'hidden', 'removed')),
  cleared boolean not null default false,
  pinned boolean not null default false,
  locked boolean not null default false,
  likes int not null default 0,
  replies int not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  last_at timestamptz not null default now(),
  words tsvector
);
create index on public.posts (status, created_at desc);
create index on public.posts (status, last_at desc);
create index on public.posts (topic, status, created_at desc);
create index on public.posts (author, created_at desc);
create index on public.posts using gin (words);
create table public.comments (
  id bigint generated always as identity primary key,
  author uuid references public.profiles (id) on delete cascade,
  post_id bigint references public.posts (id) on delete cascade,
  page text check (page ~ '^(films|news|articles)/[a-z0-9-]{1,90}$'),
  parent bigint references public.comments (id) on delete cascade,
  body text not null check (char_length(body) <= 2000),
  status text not null default 'held' check (status in ('live', 'held', 'hidden', 'removed', 'gone')),
  cleared boolean not null default false,
  likes int not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  check ((post_id is null) <> (page is null))
);
create index on public.comments (post_id, created_at);
create index on public.comments (page, created_at);
create index on public.comments (author, created_at desc);
create index on public.comments (parent);
create index on public.comments (status) where status = 'held';
-- want: what the rules say about the photo. stored: where the file is right now ('held' is a private bucket, 'photos' the public one).
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  owner uuid references public.profiles (id) on delete set null,
  post_id bigint references public.posts (id) on delete set null,
  place int not null default 0,
  kind text not null check (kind in ('post', 'avatar')),
  w int not null check (w between 1 and 2000),
  h int not null check (h between 1 and 2000),
  bytes int not null check (bytes > 0),
  path text not null unique,
  want text not null default 'held' check (want in ('live', 'held', 'gone')),
  stored text not null default 'held' check (stored in ('held', 'photos')),
  created_at timestamptz not null default now()
);
create index on public.photos (post_id);
create index on public.photos (owner);
create index on public.photos (want, stored);
alter table public.profiles add foreign key (avatar) references public.photos (id) on delete set null;
create table public.likes (
  member uuid not null references public.profiles (id) on delete cascade,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((post_id is null) <> (comment_id is null)),
  unique nulls not distinct (member, post_id, comment_id)
);
create index on public.likes (post_id);
create index on public.likes (comment_id);
create table public.follows (
  follower uuid not null references public.profiles (id) on delete cascade,
  followed uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followed), check (follower <> followed)
);
create index on public.follows (followed);
create table public.blocks (
  blocker uuid not null references public.profiles (id) on delete cascade,
  blocked uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked), check (blocker <> blocked)
);
create index on public.blocks (blocked);
create table public.notices (
  id bigint generated always as identity primary key,
  member uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('comment', 'reply', 'like', 'follow', 'approved', 'removed', 'suspended')),
  actor uuid references public.profiles (id) on delete cascade,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  note text not null default '',
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notices (member, created_at desc);
create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid references public.profiles (id) on delete set null,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete cascade,
  reason text not null check (reason in ('spam', 'hate', 'sexual', 'child', 'violence', 'illegal', 'copyright', 'private', 'false', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  open boolean not null default true,
  refused boolean not null default false,       -- a moderator found nothing wrong
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id, profile_id) = 1)
);
create unique index on public.reports (reporter, post_id);      -- one report by one member for one thing
create unique index on public.reports (reporter, comment_id);
create unique index on public.reports (reporter, profile_id);
create index on public.reports (open) where open;
create table public.modlog (
  id bigint generated always as identity primary key,
  moderator uuid, action text not null, target text not null, reason text not null default '', created_at timestamptz not null default now()
);

-- Server-only tables.
create table app.settings (
  one boolean primary key default true check (one),
  signups boolean not null default false,       -- new accounts
  writing boolean not null default true,        -- posts and comments
  uploads boolean not null default true,        -- photos
  review text not null default 'off' check (review in ('off', 'new', 'photos', 'all')), -- what waits for a moderator before it appears
  autohide boolean not null default true,       -- what several members report hides itself until a moderator has looked
  mailing boolean not null default false,       -- the newsletter
  blocked_words text[] not null default '{}',
  pow_bits int not null default 18,
  ip_day int not null default 12,               -- new accounts a day from one network
  mails_day int not null default 95,            -- the free mail plan allows 100
  photos_day int not null default 400,
  storage_max bigint not null default 900000000, -- the free plan allows 1 GB
  terms text not null default '2026-12',
  functions_url text not null default ''
);
insert into app.settings default values;
create table app.hits (member uuid not null, kind text not null, at timestamptz not null default now(), mark text);
create index on app.hits (member, kind, at);
create index on app.hits (at);
create table app.salts (day date primary key, salt text not null default encode(extensions.gen_random_bytes(16), 'hex'));
create table app.signups (net text not null, at timestamptz not null default now());
create index on app.signups (net, at);
create table app.mails (address text not null, at timestamptz not null default now());
create index on app.mails (at);
create table app.sent (item text primary key, at timestamptz not null default now(), state text not null default 'seen', note text not null default '');

-- Who is asking.
create function app.is_mod() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.role = 'mod' and (p.suspended_until is null or p.suspended_until < now()) from public.profiles p where p.id = auth.uid()), false)
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'   -- signed in with the authenticator code as well
$$;
create function app.blocked_by_me(who uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = who)
$$;
create function app.my_follows() returns setof uuid language sql stable security definer set search_path = '' as $$ select followed from public.follows where follower = auth.uid() $$;
create function app.can_see_post(pid bigint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posts p where p.id = pid and (p.status = 'live' or p.author = auth.uid())) or app.is_mod()
$$;

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.photos enable row level security;
alter table public.likes enable row level security;
alter table public.follows enable row level security;
alter table public.blocks enable row level security;
alter table public.notices enable row level security;
alter table public.reports enable row level security;
alter table public.modlog enable row level security;
alter table app.settings enable row level security;
alter table app.hits enable row level security;
alter table app.salts enable row level security;
alter table app.signups enable row level security;
alter table app.mails enable row level security;
alter table app.sent enable row level security;

-- A member appears to others with a first contribution that is open to all.
create policy see on public.profiles for select to anon, authenticated using (approved > 0 or role = 'mod' or id = (select auth.uid()) or (select app.is_mod()));
create policy own on public.accounts for select to authenticated using (id = (select auth.uid()));
create policy see on public.posts for select to anon, authenticated using ((status = 'live' and not app.blocked_by_me(author)) or (author = (select auth.uid()) and status <> 'removed') or (select app.is_mod()));
create policy see on public.comments for select to anon, authenticated using (
  ((status = 'live' and not app.blocked_by_me(author)) or status = 'gone' or (author = (select auth.uid()) and status <> 'removed') or (select app.is_mod()))
  and (post_id is null or app.can_see_post(post_id)));
create policy see on public.photos for select to anon, authenticated using ((want = 'live' and stored = 'photos') or (owner = (select auth.uid()) and want <> 'gone') or (select app.is_mod()));
create policy own on public.likes for select to authenticated using (member = (select auth.uid()));
create policy own on public.follows for select to authenticated using (follower = (select auth.uid()));
create policy own on public.blocks for select to authenticated using (blocker = (select auth.uid()));
create policy own on public.notices for select to authenticated using (member = (select auth.uid()));
create policy mods on public.reports for select to authenticated using ((select app.is_mod()));
create policy mods on public.modlog for select to authenticated using ((select app.is_mod()));

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant usage on schema app to anon, authenticated;            -- only to run the three checks above inside the rules
revoke all on all tables in schema app from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.is_mod(), app.blocked_by_me(uuid), app.my_follows(), app.can_see_post(bigint) to anon, authenticated;
grant select (id, handle, name, bio, avatar, role, followers, following, posts, created_at) on public.profiles to anon, authenticated;
grant select (id, author, kind, topic, title, body, lang, status, pinned, locked, likes, replies, created_at, edited_at, last_at) on public.posts to anon, authenticated;
grant select (id, author, post_id, page, parent, body, status, likes, created_at, edited_at) on public.comments to anon, authenticated;
grant select (id, owner, post_id, place, kind, w, h, path, want, stored) on public.photos to anon, authenticated;
grant select on public.accounts, public.likes, public.follows, public.blocks, public.notices, public.reports, public.modlog to authenticated;

-- Files: a private bucket for what waits, a public one for what is approved. Only the server writes to either.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('held', 'held', false, 600000, array['image/jpeg']), ('photos', 'photos', true, 600000, array['image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "own waiting photos" on storage.objects for select to authenticated using (bucket_id = 'held' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select app.is_mod())));
