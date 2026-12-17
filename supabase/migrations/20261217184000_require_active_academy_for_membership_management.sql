drop policy if exists "Academy owner invites athletes" on public.pe360_academy_memberships;
create policy "Active academy owners invite athletes"
on public.pe360_academy_memberships
for insert to authenticated
with check (
 academy_owner_id=(select auth.uid())
 and role='athlete'
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code='academy'
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
);
drop policy if exists "Academy owner manages memberships" on public.pe360_academy_memberships;
create policy "Active academy owners manage memberships"
on public.pe360_academy_memberships
for update to authenticated
using (
 academy_owner_id=(select auth.uid())
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code='academy'
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
)
with check (
 academy_owner_id=(select auth.uid())
 and exists (
  select 1 from public.pe360_entitlements e
  where e.user_id=(select auth.uid())
   and e.plan_code='academy'
   and e.status='active'
   and e.starts_at is not null and e.starts_at<=now()
   and e.expires_at is not null and e.expires_at>now()
 )
);
drop policy if exists "Academy owners remove their membership links" on public.pe360_academy_memberships;
create policy "Academy owners remove their membership links"
on public.pe360_academy_memberships
for delete to authenticated
using (academy_owner_id=(select auth.uid()));