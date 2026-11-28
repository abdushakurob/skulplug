-- SkulPlug Supabase Database Schema (Real Campus Commerce & Offline QR Settlement)
-- Paste this into your Supabase SQL Editor to enable multi-user cloud persistence.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  handle text not null default '',
  university text not null default '',
  campus text not null default 'Gidan Kwano',
  department text not null default '',
  wallet_address text,
  business_mode boolean not null default false,
  offline_reserve_sol numeric not null default 0.5,
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  seller_handle text not null,
  seller_name text not null,
  seller_wallet text not null default '',
  title text not null,
  category text not null,
  campus text not null,
  price_sol numeric not null check (price_sol > 0),
  description text not null default '',
  is_service boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.escrows (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings(id) on delete set null,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  buyer_handle text not null,
  buyer_wallet text not null default '',
  seller_handle text not null,
  seller_wallet text not null default '',
  title text not null,
  amount_sol numeric not null check (amount_sol > 0),
  campus text not null,
  step int not null default 3,
  status text not null default 'active',
  tx_signature text,
  created_at timestamptz not null default now()
);

create table if not exists public.split_bills (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  creator_handle text not null,
  creator_wallet text not null default '',
  title text not null,
  category text not null,
  total_sol numeric not null check (total_sol > 0),
  status text not null default 'open',
  participants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.offline_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  payer_wallet text not null,
  recipient_wallet text not null,
  merchant text not null,
  location text not null default '',
  amount_sol numeric not null check (amount_sol > 0),
  memo text not null default '',
  voucher_signature text,
  status text not null default 'queued',
  tx_signature text,
  created_at timestamptz not null default now()
);

create table if not exists public.business_orders (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references auth.users(id) on delete cascade,
  customer_handle text not null default '',
  item_summary text not null,
  amount_sol numeric not null check (amount_sol > 0),
  channel text not null default 'Counter QR',
  status text not null default 'pending',
  tx_signature text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.escrows enable row level security;
alter table public.split_bills enable row level security;
alter table public.offline_payments enable row level security;
alter table public.business_orders enable row level security;

-- Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Authenticated users read all listings" on public.listings
  for select using (auth.role() = 'authenticated');

create policy "Users manage own listings" on public.listings
  for insert with check (auth.uid() = seller_id);

create policy "Users update own listings" on public.listings
  for update using (auth.uid() = seller_id);

create policy "Users delete own listings" on public.listings
  for delete using (auth.uid() = seller_id);

create policy "Users manage own escrows" on public.escrows
  for all using (auth.uid() = buyer_id) with check (auth.uid() = buyer_id);

create policy "Users manage own split bills" on public.split_bills
  for all using (auth.uid() = creator_id) with check (auth.uid() = creator_id);

create policy "Users manage own offline payments" on public.offline_payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Merchants manage own business orders" on public.business_orders
  for all using (auth.uid() = merchant_id) with check (auth.uid() = merchant_id);
