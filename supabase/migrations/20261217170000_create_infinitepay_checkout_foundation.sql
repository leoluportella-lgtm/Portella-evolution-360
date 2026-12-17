create table if not exists public.pe360_plan_catalog (
  plan_code text primary key,
  display_name text not null,
  amount_cents integer,
  currency text not null default 'BRL' check (currency = 'BRL'),
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint pe360_plan_amount_positive check (amount_cents is null or amount_cents >= 100)
);
insert into public.pe360_plan_catalog (plan_code, display_name, amount_cents, active)
values ('athlete_premium', 'Atleta Premium', null, true),
       ('academy_professor', 'Academia / Professor', null, true)
on conflict (plan_code) do nothing;
create table if not exists public.pe360_payment_orders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null references public.pe360_plan_catalog(plan_code),
  amount_cents integer not null check (amount_cents >= 100),
  currency text not null default 'BRL' check (currency = 'BRL'),
  status text not null default 'pending' check (status in ('pending','paid','canceled','refunded','failed')),
  order_nsu text not null unique,
  checkout_url text,
  invoice_slug text,
  transaction_nsu text,
  capture_method text,
  receipt_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pe360_payment_orders_owner_created_idx
on public.pe360_payment_orders (owner_id, created_at desc);
alter table public.pe360_plan_catalog enable row level security;
alter table public.pe360_payment_orders enable row level security;
revoke all on public.pe360_plan_catalog from anon, authenticated;
revoke all on public.pe360_payment_orders from anon, authenticated;
grant select on public.pe360_payment_orders to authenticated;
drop policy if exists "Users can read their own payment orders" on public.pe360_payment_orders;
create policy "Users can read their own payment orders"
on public.pe360_payment_orders for select to authenticated
using ((select auth.uid()) = owner_id);
grant all on public.pe360_plan_catalog to service_role;
grant all on public.pe360_payment_orders to service_role;
