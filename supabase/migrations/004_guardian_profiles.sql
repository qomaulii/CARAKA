-- CARAKA Migration 004: Data orang tua/wali yang terhubung ke satu akun siswa.
-- Jalankan sekali melalui Supabase Dashboard > SQL Editor sebelum memakai menu Data Wali.

create table if not exists public.guardian_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  relationship text check (
    relationship is null or relationship in ('Ibu', 'Ayah', 'Wali', 'Lainnya')
  ),
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_guardian_profiles_email
  on public.guardian_profiles (lower(email))
  where email is not null;

alter table public.guardian_profiles enable row level security;

revoke all on public.guardian_profiles from anon;
grant select, insert, update on public.guardian_profiles to authenticated;

drop policy if exists "Users can read their own guardian profile" on public.guardian_profiles;
create policy "Users can read their own guardian profile"
  on public.guardian_profiles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own guardian profile" on public.guardian_profiles;
create policy "Users can create their own guardian profile"
  on public.guardian_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own guardian profile" on public.guardian_profiles;
create policy "Users can update their own guardian profile"
  on public.guardian_profiles
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
