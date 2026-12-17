create or replace function public.pe360_process_refunded_order(p_order_id uuid,p_transaction_nsu text,p_invoice_slug text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare
 v_order public.pe360_payment_orders%rowtype; v_current public.pe360_entitlements%rowtype;
 v_current_source_created timestamptz; v_previous_order_id uuid; v_plan text;
 v_new_expiry timestamptz; v_now timestamptz:=now();
begin
 select * into v_order from public.pe360_payment_orders where id=p_order_id for update;
 if not found then raise exception 'Payment order not found'; end if;
 if v_order.status='refunded' then return; end if;
 if nullif(p_transaction_nsu,'') is null or nullif(p_invoice_slug,'') is null then raise exception 'Refund transaction identifiers are required'; end if;
 if v_order.status='pending' then
  update public.pe360_payment_orders set status='refunded',transaction_nsu=p_transaction_nsu,invoice_slug=p_invoice_slug,updated_at=v_now where id=v_order.id;
  return;
 end if;
 if v_order.status<>'paid' then raise exception 'Only a pending or paid order can be refunded'; end if;
 if nullif(v_order.transaction_nsu,'') is null or v_order.transaction_nsu<>p_transaction_nsu or nullif(v_order.invoice_slug,'') is null or v_order.invoice_slug<>p_invoice_slug then raise exception 'Refund transaction identifiers do not match the paid order'; end if;
 perform pg_advisory_xact_lock(hashtextextended(v_order.owner_id::text,0));
 v_plan:=case v_order.plan_code when 'athlete_premium' then 'premium' when 'academy_professor' then 'academy' end;
 select * into v_current from public.pe360_entitlements where user_id=v_order.owner_id for update;
 if v_current.user_id is not null and v_current.plan_code=v_plan and v_current.expires_at is not null then
  if v_current.source_order_id=v_order.id then
   select id into v_previous_order_id from public.pe360_payment_orders where owner_id=v_order.owner_id and plan_code=v_order.plan_code and status='paid' and created_at<v_order.created_at and id<>v_order.id order by created_at desc limit 1;
   v_new_expiry:=v_current.expires_at-interval '30 days';
   update public.pe360_entitlements set expires_at=v_new_expiry,source_order_id=v_previous_order_id,status=case when v_new_expiry>v_now and coalesce(starts_at,v_now)<=v_now then 'active' else 'inactive' end,updated_at=v_now where user_id=v_order.owner_id;
  elsif v_current.source_order_id is not null then
   select created_at into v_current_source_created from public.pe360_payment_orders where id=v_current.source_order_id;
   if v_current_source_created is not null and v_current_source_created>v_order.created_at then
    v_new_expiry:=v_current.expires_at-interval '30 days';
    update public.pe360_entitlements set expires_at=v_new_expiry,status=case when v_new_expiry>v_now and coalesce(starts_at,v_now)<=v_now then 'active' else 'inactive' end,updated_at=v_now where user_id=v_order.owner_id;
   end if;
  end if;
 end if;
 update public.pe360_payment_orders set status='refunded',updated_at=v_now where id=v_order.id;
end $$;
revoke all on function public.pe360_process_refunded_order(uuid,text,text) from public,anon,authenticated;
grant execute on function public.pe360_process_refunded_order(uuid,text,text) to service_role;