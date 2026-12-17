-- Preserve data portability and deletion rights after Premium expiry.
-- Read/delete remain limited to the authenticated owner; writes still require active Premium.
drop policy if exists pe360_premium_records_select_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_select_owner
  on public.pe360_premium_records for select to authenticated
  using (owner_id = (select auth.uid()));
drop policy if exists pe360_premium_records_delete_active_owner on public.pe360_premium_records;
create policy pe360_premium_records_delete_owner
  on public.pe360_premium_records for delete to authenticated
  using (owner_id = (select auth.uid()));
