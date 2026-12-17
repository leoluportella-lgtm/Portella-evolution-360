drop policy if exists pe360_premium_records_insert_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_insert_active_owner
on public.pe360_premium_records
for insert to authenticated
with check (
 owner_id=(select auth.uid())
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code in ('premium','academy')
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
);
drop policy if exists pe360_premium_records_update_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_update_active_owner
on public.pe360_premium_records
for update to authenticated
using (
 owner_id=(select auth.uid())
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code in ('premium','academy')
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
)
with check (
 owner_id=(select auth.uid())
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code in ('premium','academy')
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
);