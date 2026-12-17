alter table public.pe360_user_consents
add column if not exists revoked_at timestamptz;

drop policy if exists "Users update own consents" on public.pe360_user_consents;
create policy "Users update own consents"
on public.pe360_user_consents
for update to authenticated
using (user_id=(select auth.uid()))
with check (user_id=(select auth.uid()));