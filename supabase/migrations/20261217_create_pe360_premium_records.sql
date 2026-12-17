-- PORTELLA EVOLUTION 360: armazenamento dedicado para registros Premium.
-- Não migra nem remove dados existentes. A aplicação será roteada para esta tabela
-- somente após o mapeamento e os testes de sincronização.
create table if not exists public.pe360_premium_records (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  namespace text not null default 'app',
  record_key text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pe360_premium_records_owner_namespace_key unique (owner_id, namespace, record_key)
);
create index if not exists pe360_premium_records_owner_updated_idx
  on public.pe360_premium_records (owner_id, updated_at desc);
alter table public.pe360_premium_records enable row level security;
grant select, insert, update, delete on public.pe360_premium_records to authenticated;
drop policy if exists pe360_premium_records_select_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_select_active_owner
  on public.pe360_premium_records for select to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.pe360_entitlements e
      where e.user_id = (select auth.uid())
        and e.plan_code = 'athlete_premium'
        and e.status = 'active'
        and e.starts_at is not null and e.starts_at <= now()
        and e.expires_at is not null and e.expires_at > now()
    )
  );
drop policy if exists pe360_premium_records_insert_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_insert_active_owner
  on public.pe360_premium_records for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.pe360_entitlements e
      where e.user_id = (select auth.uid())
        and e.plan_code = 'athlete_premium'
        and e.status = 'active'
        and e.starts_at is not null and e.starts_at <= now()
        and e.expires_at is not null and e.expires_at > now()
    )
  );
drop policy if exists pe360_premium_records_update_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_update_active_owner
  on public.pe360_premium_records for update to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.pe360_entitlements e
      where e.user_id = (select auth.uid())
        and e.plan_code = 'athlete_premium'
        and e.status = 'active'
        and e.starts_at is not null and e.starts_at <= now()
        and e.expires_at is not null and e.expires_at > now()
    )
  )
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.pe360_entitlements e
      where e.user_id = (select auth.uid())
        and e.plan_code = 'athlete_premium'
        and e.status = 'active'
        and e.starts_at is not null and e.starts_at <= now()
        and e.expires_at is not null and e.expires_at > now()
    )
  );
drop policy if exists pe360_premium_records_delete_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_delete_active_owner
  on public.pe360_premium_records for delete to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.pe360_entitlements e
      where e.user_id = (select auth.uid())
        and e.plan_code = 'athlete_premium'
        and e.status = 'active'
        and e.starts_at is not null and e.starts_at <= now()
        and e.expires_at is not null and e.expires_at > now()
    )
  );
