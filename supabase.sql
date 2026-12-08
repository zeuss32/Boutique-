-- À exécuter une fois dans Supabase (SQL Editor)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  address text not null,
  notes text,
  items jsonb not null,
  total integer not null,
  status text not null default 'nouvelle'
);
alter table public.orders enable row level security;
create policy "insert commandes publiques" on public.orders for insert to anon with check (true);
-- Pas de lecture publique : seule l'équipe (tableau de bord Supabase) voit les commandes.
