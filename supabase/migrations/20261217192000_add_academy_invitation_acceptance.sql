alter table public.pe360_academy_memberships
 add column if not exists academy_name text,
 add column if not exists athlete_email text,
 add column if not exists academy_owner_email text;

create or replace function public.pe360_invite_athlete_by_email(p_email text,p_academy_name text default null)
returns uuid language plpgsql security definer
set search_path=public,auth,pg_temp as $$
declare
 v_owner uuid:=auth.uid(); v_owner_email text; v_athlete uuid;
 v_email text:=lower(trim(coalesce(p_email,'')));
 v_academy text:=nullif(trim(coalesce(p_academy_name,'')),'');
 v_membership_id uuid; v_existing_status text;
begin
 if v_owner is null then raise exception 'Authentication required'; end if;
 if v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid athlete email'; end if;
 if not exists(select 1 from public.pe360_entitlements e where e.user_id=v_owner and e.plan_code='academy' and e.status='active' and e.starts_at<=now() and e.expires_at>now()) then raise exception 'An active academy entitlement is required'; end if;
 select email into v_owner_email from auth.users where id=v_owner;
 select id into v_athlete from auth.users where lower(email)=v_email limit 1;
 if v_athlete is null then raise exception 'No account found for this email. Ask the athlete to register first.'; end if;
 if v_athlete=v_owner then raise exception 'You cannot invite your own account'; end if;
 if v_academy is null then select nullif(trim(payload->'value'->>'academia'),'') into v_academy from public.user_records where owner_id=v_owner and record_key='pe360_professor_profile' limit 1; end if;
 v_academy:=coalesce(v_academy,'Academia');
 if length(v_academy)>120 then raise exception 'Academy name is too long'; end if;
 insert into public.pe360_academy_memberships(academy_owner_id,athlete_id,role,status,academy_name,athlete_email,academy_owner_email)
 values(v_owner,v_athlete,'athlete','pending',v_academy,v_email,v_owner_email)
 on conflict(academy_owner_id,athlete_id) do update set role='athlete',status='pending',academy_name=excluded.academy_name,athlete_email=excluded.athlete_email,academy_owner_email=excluded.academy_owner_email
 where public.pe360_academy_memberships.status='revoked'
 returning id into v_membership_id;
 if v_membership_id is not null then return v_membership_id; end if;
 select id,status into v_membership_id,v_existing_status from public.pe360_academy_memberships where academy_owner_id=v_owner and athlete_id=v_athlete;
 if v_existing_status='active' then raise exception 'This athlete is already linked to your academy'; end if;
 return v_membership_id;
end $$;

create or replace function public.pe360_accept_academy_invite(p_membership_id uuid)
returns void language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_membership public.pe360_academy_memberships%rowtype;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into v_membership from public.pe360_academy_memberships where id=p_membership_id for update;
 if not found or v_membership.athlete_id<>auth.uid() or v_membership.status<>'pending' then raise exception 'Invitation not found or no longer available'; end if;
 if not exists(select 1 from public.pe360_entitlements e where e.user_id=v_membership.academy_owner_id and e.plan_code='academy' and e.status='active' and e.starts_at<=now() and e.expires_at>now()) then raise exception 'The academy plan is no longer active'; end if;
 update public.pe360_academy_memberships set status='active' where id=p_membership_id;
end $$;

create or replace function public.pe360_decline_academy_invite(p_membership_id uuid)
returns void language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 update public.pe360_academy_memberships set status='revoked' where id=p_membership_id and athlete_id=auth.uid() and status='pending';
 if not found then raise exception 'Invitation not found or no longer available'; end if;
end $$;

create or replace function public.pe360_revoke_academy_membership(p_membership_id uuid)
returns void language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.pe360_entitlements e where e.user_id=auth.uid() and e.plan_code='academy' and e.status='active' and e.starts_at<=now() and e.expires_at>now()) then raise exception 'An active academy entitlement is required'; end if;
 update public.pe360_academy_memberships set status='revoked' where id=p_membership_id and academy_owner_id=auth.uid() and status in ('pending','active');
 if not found then raise exception 'Membership not found or already revoked'; end if;
end $$;

revoke all on function public.pe360_invite_athlete_by_email(text,text) from public,anon;
revoke all on function public.pe360_accept_academy_invite(uuid) from public,anon;
revoke all on function public.pe360_decline_academy_invite(uuid) from public,anon;
revoke all on function public.pe360_revoke_academy_membership(uuid) from public,anon;
grant execute on function public.pe360_invite_athlete_by_email(text,text) to authenticated;
grant execute on function public.pe360_accept_academy_invite(uuid) to authenticated;
grant execute on function public.pe360_decline_academy_invite(uuid) to authenticated;
grant execute on function public.pe360_revoke_academy_membership(uuid) to authenticated;