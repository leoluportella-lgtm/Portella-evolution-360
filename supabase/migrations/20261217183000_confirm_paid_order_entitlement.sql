create or replace function public.pe360_confirm_paid_order(
 p_order_id uuid,
 p_invoice_slug text,
 p_transaction_nsu text,
 p_capture_method text default null,
 p_receipt_url text default null
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
 v_order public.pe360_payment_orders%rowtype;
 v_current public.pe360_entitlements%rowtype;
 v_current_source_created timestamptz;
 v_plan text;
 v_start timestamptz;
 v_expiry timestamptz;
 v_now timestamptz := now();
begin
 select * into v_order from public.pe360_payment_orders where id=p_order_id for update;
 if not found then raise exception 'Payment order not found'; end if;
 if v_order.plan_code not in ('athlete_premium','academy_professor') then raise exception 'Unsupported payment plan'; end if;
 if v_order.status not in ('pending','paid') then raise exception 'Payment order is not eligible for confirmation'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_order.owner_id::text,0));
 select * into v_current from public.pe360_entitlements where user_id=v_order.owner_id for update;
 if v_current.source_order_id=v_order.id then
  update public.pe360_payment_orders set status='paid',invoice_slug=coalesce(nullif(p_invoice_slug,''),invoice_slug),transaction_nsu=coalesce(nullif(p_transaction_nsu,''),transaction_nsu),capture_method=coalesce(nullif(p_capture_method,''),capture_method),receipt_url=coalesce(nullif(p_receipt_url,''),receipt_url),updated_at=v_now where id=v_order.id;
  return;
 end if;
 if v_current.source_order_id is not null then
  select created_at into v_current_source_created from public.pe360_payment_orders where id=v_current.source_order_id;
  if v_current_source_created is not null and v_current_source_created>=v_order.created_at then
   update public.pe360_payment_orders set status='paid',invoice_slug=coalesce(nullif(p_invoice_slug,''),invoice_slug),transaction_nsu=coalesce(nullif(p_transaction_nsu,''),transaction_nsu),capture_method=coalesce(nullif(p_capture_method,''),capture_method),receipt_url=coalesce(nullif(p_receipt_url,''),receipt_url),updated_at=v_now where id=v_order.id;
   return;
  end if;
 end if;
 v_plan:=case v_order.plan_code when 'athlete_premium' then 'premium' when 'academy_professor' then 'academy' end;
 if v_current.user_id is not null and v_current.plan_code=v_plan and v_current.status='active' and v_current.expires_at is not null and v_current.expires_at>v_now then
  v_start:=coalesce(v_current.starts_at,v_now);
  v_expiry:=v_current.expires_at+interval '30 days';
 else v_start:=v_now; v_expiry:=v_now+interval '30 days'; end if;
 insert into public.pe360_entitlements(user_id,plan_code,status,starts_at,expires_at,source_order_id,updated_at)
 values(v_order.owner_id,v_plan,'active',v_start,v_expiry,v_order.id,v_now)
 on conflict(user_id) do update set plan_code=excluded.plan_code,status='active',starts_at=excluded.starts_at,expires_at=excluded.expires_at,source_order_id=excluded.source_order_id,updated_at=excluded.updated_at;
 update public.pe360_payment_orders set status='paid',invoice_slug=coalesce(nullif(p_invoice_slug,''),invoice_slug),transaction_nsu=coalesce(nullif(p_transaction_nsu,''),transaction_nsu),capture_method=coalesce(nullif(p_capture_method,''),capture_method),receipt_url=coalesce(nullif(p_receipt_url,''),receipt_url),updated_at=v_now where id=v_order.id;
end;
$$;
revoke all on function public.pe360_confirm_paid_order(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.pe360_confirm_paid_order(uuid,text,text,text,text) to service_role;