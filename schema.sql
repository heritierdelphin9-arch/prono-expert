-- PRONO EXPERT: base de données de départ pour Supabase (PostgreSQL)
-- Exécuter après création du projet Supabase. Ne pas utiliser de mot de passe partagé.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  role text not null default 'user' check (role in ('user','admin')),
  vip_lifetime boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  sport text not null,
  competition text,
  participant_a text not null,
  participant_b text not null,
  starts_at timestamptz,
  market text not null,
  selection text not null,
  probability numeric(5,2) check (probability > 0 and probability < 100),
  tier text not null default 'free' check (tier in ('free','vip')),
  analysis text,
  result text not null default 'pending' check (result in ('pending','won','lost','void')),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.vip_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  provider text not null check (provider in ('mtn','moov')),
  amount_xof integer not null check (amount_xof = 1000),
  provider_reference text unique,
  status text not null default 'pending' check (status in ('pending','confirmed','failed','refunded')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);

alter table public.profiles enable row level security;
alter table public.predictions enable row level security;
alter table public.vip_payments enable row level security;

-- Profils : chaque utilisateur ne lit/modifie que son profil. Le rôle admin
-- doit être attribué depuis le tableau de bord Supabase par le propriétaire.
create policy "read own profile" on public.profiles for select
  using (auth.uid() = id);
create policy "update own profile safe fields" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id and role = 'user');

-- Pronostics publiés : les visiteurs authentifiés peuvent lire les pronostics gratuits;
-- le contrôle VIP est à appliquer via une vue/RPC ou Edge Function sécurisée avant prod.
create policy "read published free predictions" on public.predictions for select
  using (published = true and tier = 'free');
create policy "admin manages predictions" on public.predictions for all
  using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role='admin'))
  with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role='admin'));

-- Paiements : l'utilisateur ne peut lire que ses transactions.
create policy "read own payments" on public.vip_payments for select
  using (auth.uid() = user_id);
-- Aucune politique d'écriture client : création et confirmation doivent passer
-- par une fonction serveur qui vérifie le fournisseur de paiement.
