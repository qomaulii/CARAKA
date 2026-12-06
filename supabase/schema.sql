-- CARAKA: Skema Lengkap Database (Profil Siswa, Role Pengguna, dan Ringkasan Sesi Pembelajaran).
-- Jalankan melalui Supabase Dashboard > SQL Editor. Idempotent dan aman dijalankan ulang.

-- ============================================================
-- 1. TABEL PROFIL SISWA
-- ============================================================

create table if not exists public.student_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 80),
  grade smallint check (grade is null or grade between 3 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_profiles_grade
  on public.student_profiles (grade);

create index if not exists idx_student_profiles_created_at
  on public.student_profiles (created_at desc);

alter table public.student_profiles enable row level security;

grant select, insert, update on public.student_profiles to authenticated;

-- ============================================================
-- 2. TABEL ROLE PENGGUNA (student / admin)
-- ============================================================

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

revoke all on public.user_roles from anon;
revoke insert, update, delete on public.user_roles from authenticated;
grant select on public.user_roles to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

drop policy if exists "Users can read their own role" on public.user_roles;
create policy "Users can read their own role"
  on public.user_roles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins can read all user roles" on public.user_roles;
create policy "Admins can read all user roles"
  on public.user_roles
  for select
  to authenticated
  using (public.is_admin());

-- ============================================================
-- 3. KEBIJAKAN RLS PROFIL SISWA
-- ============================================================

drop policy if exists "Students can read their own profile" on public.student_profiles;
create policy "Students can read their own profile"
  on public.student_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Admins can read all student profiles" on public.student_profiles;
create policy "Admins can read all student profiles"
  on public.student_profiles
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Students can create their own profile" on public.student_profiles;
create policy "Students can create their own profile"
  on public.student_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Students can update their own profile" on public.student_profiles;
create policy "Students can update their own profile"
  on public.student_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ============================================================
-- 4. TRIGGER REGISTRASI OTOMATIS
-- ============================================================

create or replace function public.handle_new_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text;
  profile_grade integer;
begin
  -- Registrasi publik selalu mendapat role 'student'.
  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id) do nothing;

  profile_name := nullif(trim(new.raw_user_meta_data ->> 'full_name'), '');

  begin
    profile_grade := (new.raw_user_meta_data ->> 'grade')::integer;
  exception when others then
    profile_grade := null;
  end;

  if profile_grade is not null and profile_grade not between 3 and 6 then
    profile_grade := null;
  end if;

  if profile_name is not null then
    insert into public.student_profiles (id, full_name, grade)
    values (new.id, profile_name, profile_grade)
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_student_profile on auth.users;
create trigger on_auth_user_created_student_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_student_profile();

-- Backfill untuk akun yang sudah ada sebelum migration.
insert into public.user_roles (user_id, role)
select id, 'student'
from auth.users
on conflict (user_id) do nothing;

-- ============================================================
-- 5. TABEL RINGKASAN SESI PEMBELAJARAN
-- ============================================================

create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  client_session_id text not null check (char_length(trim(client_session_id)) between 1 and 120),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_type text not null check (activity_type in ('knowledge', 'creativity', 'self-expression')),
  grade smallint not null check (grade between 3 and 6),
  completed_at timestamptz not null default now(),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  category text,
  difficulty_before text,
  difficulty_after text,
  difficulty_change text check (difficulty_change is null or difficulty_change in ('increased', 'maintained', 'decreased', 'initial')),
  total_items integer check (total_items is null or total_items >= 0),
  correct_count integer check (correct_count is null or correct_count >= 0),
  accuracy numeric(5,2) check (accuracy is null or (accuracy >= 0 and accuracy <= 100)),
  indicators jsonb not null default '{}'::jsonb,
  adaptive_recommendation jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint learning_sessions_user_client_session_unique unique (user_id, client_session_id)
);

create index if not exists idx_learning_sessions_user_completed
  on public.learning_sessions (user_id, completed_at desc);

create index if not exists idx_learning_sessions_activity_completed
  on public.learning_sessions (activity_type, completed_at desc);

create index if not exists idx_learning_sessions_grade_activity_completed
  on public.learning_sessions (grade, activity_type, completed_at desc);

create index if not exists idx_learning_sessions_completed_at
  on public.learning_sessions (completed_at desc);

alter table public.learning_sessions enable row level security;

revoke all on public.learning_sessions from anon;
revoke update, delete on public.learning_sessions from authenticated;
grant select, insert on public.learning_sessions to authenticated;

drop policy if exists "Students can read their own learning sessions" on public.learning_sessions;
create policy "Students can read their own learning sessions"
  on public.learning_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students can insert their own learning sessions" on public.learning_sessions;
create policy "Students can insert their own learning sessions"
  on public.learning_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Admins can read all learning sessions" on public.learning_sessions;
create policy "Admins can read all learning sessions"
  on public.learning_sessions
  for select
  to authenticated
  using (public.is_admin());

-- ============================================================
-- 6. FUNGSI DAFTAR SISWA UNTUK ADMIN
-- ============================================================

create or replace function public.admin_list_students()
returns table (
  id uuid,
  full_name text,
  grade smallint,
  email text,
  role text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak: hanya admin yang dapat melihat data siswa.';
  end if;

  return query
  select
    u.id,
    coalesce(
      nullif(trim(sp.full_name), ''),
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      'Siswa'
    )::text as full_name,
    sp.grade,
    u.email::text,
    coalesce(ur.role, 'student')::text as role,
    coalesce(sp.created_at, u.created_at) as created_at,
    coalesce(sp.updated_at, u.created_at) as updated_at
  from auth.users u
  left join public.student_profiles sp on sp.id = u.id
  left join public.user_roles ur on ur.user_id = u.id
  where coalesce(ur.role, 'student') = 'student'
  order by coalesce(sp.created_at, u.created_at) desc;
end;
$$;

grant execute on function public.admin_list_students() to authenticated;

create or replace function public.admin_get_student(target_user_id uuid)
returns table (
  id uuid,
  full_name text,
  grade smallint,
  email text,
  role text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak: hanya admin yang dapat melihat detail siswa.';
  end if;

  return query
  select
    u.id,
    coalesce(
      nullif(trim(sp.full_name), ''),
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      'Siswa'
    )::text as full_name,
    sp.grade,
    u.email::text,
    coalesce(ur.role, 'student')::text as role,
    coalesce(sp.created_at, u.created_at) as created_at,
    coalesce(sp.updated_at, u.created_at) as updated_at
  from auth.users u
  left join public.student_profiles sp on sp.id = u.id
  left join public.user_roles ur on ur.user_id = u.id
  where u.id = target_user_id
    and coalesce(ur.role, 'student') = 'student';
end;
$$;

grant execute on function public.admin_get_student(uuid) to authenticated;
