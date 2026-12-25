-- Posts and comments in the reader's language. One row for each text and language; only the server writes here, and whoever may read the original while it is up may read its translation.
create table public.translations (
  id bigint generated always as identity primary key,
  post_id bigint references public.posts (id) on delete cascade,
  comment_id bigint references public.comments (id) on delete cascade,
  lang text not null check (lang ~ '^[a-zA-Z-]{2,8}$'),
  src text not null check (src ~ '^[a-zA-Z-]{2,8}$'),
  title text not null default '' check (char_length(title) <= 400),
  body text not null default '' check (char_length(body) <= 10000),
  maker text not null check (maker in ('checked', 'machine')),
  made_at timestamptz not null default now(),
  check (num_nonnulls(post_id, comment_id) = 1),
  unique (post_id, lang), unique (comment_id, lang)
);
alter table public.translations enable row level security;
create policy see on public.translations for select to anon, authenticated using (
  exists (select 1 from public.posts p where p.id = post_id and p.status = 'live') or exists (select 1 from public.comments c where c.id = comment_id and c.status = 'live'));
revoke all on public.translations from public, anon, authenticated;
grant select (post_id, comment_id, lang, src, title, body) on public.translations to anon, authenticated;
-- A changed text loses its translations at once: they belong to the old words.
create function app.forget_translations() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'posts' then delete from public.translations where post_id = new.id; else delete from public.translations where comment_id = new.id; end if; return null;
end $$;
revoke all on function app.forget_translations() from public, anon, authenticated;
create trigger forget_translations after update of title, body on public.posts for each row when (old.title is distinct from new.title or old.body is distinct from new.body) execute function app.forget_translations();
create trigger forget_translations after update of body on public.comments for each row when (old.body is distinct from new.body) execute function app.forget_translations();
