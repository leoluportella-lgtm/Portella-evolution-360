create schema if not exists private authorization postgres;
revoke all on schema private from public,anon;
grant usage on schema private to authenticated;

alter function public.pe360_invite_athlete_by_email(text,text) set schema private;
alter function public.pe360_accept_academy_invite(uuid) set schema private;
alter function public.pe360_decline_academy_invite(uuid) set schema private;
alter function public.pe360_revoke_academy_membership(uuid) set schema private;

revoke all on function private.pe360_invite_athlete_by_email(text,text) from public,anon;
revoke all on function private.pe360_accept_academy_invite(uuid) from public,anon;
revoke all on function private.pe360_decline_academy_invite(uuid) from public,anon;
revoke all on function private.pe360_revoke_academy_membership(uuid) from public,anon;
grant execute on function private.pe360_invite_athlete_by_email(text,text) to authenticated;
grant execute on function private.pe360_accept_academy_invite(uuid) to authenticated;
grant execute on function private.pe360_decline_academy_invite(uuid) to authenticated;
grant execute on function private.pe360_revoke_academy_membership(uuid) to authenticated;

create or replace function public.pe360_invite_athlete_by_email(p_email text,p_academy_name text default null)
returns uuid language sql security invoker set search_path=public,private,pg_temp
as $$ select private.pe360_invite_athlete_by_email(p_email,p_academy_name) $$;
create or replace function public.pe360_accept_academy_invite(p_membership_id uuid)
returns void language sql security invoker set search_path=public,private,pg_temp
as $$ select private.pe360_accept_academy_invite(p_membership_id) $$;
create or replace function public.pe360_decline_academy_invite(p_membership_id uuid)
returns void language sql security invoker set search_path=public,private,pg_temp
as $$ select private.pe360_decline_academy_invite(p_membership_id) $$;
create or replace function public.pe360_revoke_academy_membership(p_membership_id uuid)
returns void language sql security invoker set search_path=public,private,pg_temp
as $$ select private.pe360_revoke_academy_membership(p_membership_id) $$;

revoke all on function public.pe360_invite_athlete_by_email(text,text) from public,anon;
revoke all on function public.pe360_accept_academy_invite(uuid) from public,anon;
revoke all on function public.pe360_decline_academy_invite(uuid) from public,anon;
revoke all on function public.pe360_revoke_academy_membership(uuid) from public,anon;
grant execute on function public.pe360_invite_athlete_by_email(text,text) to authenticated;
grant execute on function public.pe360_accept_academy_invite(uuid) to authenticated;
grant execute on function public.pe360_decline_academy_invite(uuid) to authenticated;
grant execute on function public.pe360_revoke_academy_membership(uuid) to authenticated;