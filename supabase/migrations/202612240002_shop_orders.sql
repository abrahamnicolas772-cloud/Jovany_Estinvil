create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  stripe_payment_intent_id text not null unique,
  customer_email text not null,
  customer_name text not null,
  item_ids jsonb not null,
  shipping_address jsonb,
  status text not null default 'awaiting_payment' check (status in ('awaiting_payment', 'paid', 'cancelled')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.shop_orders enable row level security;
revoke all on public.shop_orders from anon, authenticated;
