create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  display_name text,
  avatar_path text,
  belt text,
  belt_degrees smallint not null default 0 check (belt_degrees between 0 and 6),
  academy text,
  instructor_name text,
  birth_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  namespace text not null check (namespace ~ '^[a-zA-Z0-9_.:-]{1,100}$'),
  record_key text not null check (length(record_key) between 1 and 200),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, namespace, record_key)
);

create index if not exists user_records_owner_namespace_idx
  on public.user_records (owner_id, namespace);
create index if not exists user_records_updated_at_idx
  on public.user_records (owner_id, updated_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists user_records_set_updated_at on public.user_records;
create trigger user_records_set_updated_at
before update on public.user_records
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.user_records enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "user_records_select_own" on public.user_records;
create policy "user_records_select_own"
on public.user_records for select to authenticated
using (owner_id = (select auth.uid()));

drop policy if exists "user_records_insert_own" on public.user_records;
create policy "user_records_insert_own"
on public.user_records for insert to authenticated
with check (owner_id = (select auth.uid()));

drop policy if exists "user_records_update_own" on public.user_records;
create policy "user_records_update_own"
on public.user_records for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

drop policy if exists "user_records_delete_own" on public.user_records;
create policy "user_records_delete_own"
on public.user_records for delete to authenticated
using (owner_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'athlete-private',
  'athlete-private',
  false,
  10485760,
  array['image/jpeg','image/png','image/webp','image/heic','application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "athlete_files_select_own" on storage.objects;
create policy "athlete_files_select_own"
on storage.objects for select to authenticated
using (bucket_id = 'athlete-private' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "athlete_files_insert_own" on storage.objects;
create policy "athlete_files_insert_own"
on storage.objects for insert to authenticated
with check (bucket_id = 'athlete-private' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "athlete_files_update_own" on storage.objects;
create policy "athlete_files_update_own"
on storage.objects for update to authenticated
using (bucket_id = 'athlete-private' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'athlete-private' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "athlete_files_delete_own" on storage.objects;
create policy "athlete_files_delete_own"
on storage.objects for delete to authenticated
using (bucket_id = 'athlete-private' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, display_name)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_records to authenticated;


-- Hardening incorporated after Security Advisor review.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;
