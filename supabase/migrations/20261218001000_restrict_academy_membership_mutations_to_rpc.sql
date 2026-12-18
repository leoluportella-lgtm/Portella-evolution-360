-- Restrict academy membership mutations to the validated invitation RPCs.
-- The browser client only reads membership rows and calls the public invoker wrappers.
-- Private SECURITY DEFINER functions enforce invite/accept/decline/revoke rules.
drop policy if exists "Active academy owners invite athletes" on public.pe360_academy_memberships;
drop policy if exists "Active academy owners manage memberships" on public.pe360_academy_memberships;
drop policy if exists "Academy owners remove their membership links" on public.pe360_academy_memberships;

-- The browser may list its own links, but cannot mutate membership rows directly.
-- All state changes must pass through the validated public RPC wrappers.
revoke insert, update, delete on public.pe360_academy_memberships from anon, authenticated;
grant select on public.pe360_academy_memberships to authenticated;
