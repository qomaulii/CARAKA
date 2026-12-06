-- CARAKA Migration 002: Sistem Role (student/admin), Tabel learning_sessions, RLS, dan Fungsi Admin.
-- Aman dijalankan berulang kali (idempotent) melalui Supabase Dashboard > SQL Editor.
-- Tidak menghapus tabel atau data lama.

-- ============================================================
-- 1. TABEL ROLE PENGGUNA (TIDAK DAPAT DIUBAH PENGGUNA BIASA)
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

-- Backfill role 'student' untuk seluruh akun yang sudah terdaftar sebelumnya.
insert into public.user_roles (user_id, role)
select id, 'student'
from auth.users
on conflict (user_id) do nothing;

-- ============================================================
-- 2. PEMBARUAN TRIGGER REGISTRASI DAN KEBIJAKAN PROFIL SISWA
-- ============================================================

create index if not exists idx_student_profiles_grade
  on public.student_profiles (grade);

create index if not exists idx_student_profiles_created_at
  on public.student_profiles (created_at desc);

drop policy if exists "Admins can read all student profiles" on public.student_profiles;
create policy "Admins can read all student profiles"
  on public.student_profiles
  for select
  to authenticated
  using (public.is_admin());

-- Trigger membuat role 'student' secara otomatis (mengabaikan metadata role dari client)
-- serta membentuk profil siswa jika metadata nama dan kelas valid.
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

  if profile_name is not null and profile_grade between 3 and 6 then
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

-- ============================================================
-- 3. TABEL RINGKASAN SESI PEMBELAJARAN (NON-SENSITIF)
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
-- 4. FUNGSI DAFTAR SISWA UNTUK ADMIN (TANPA SERVICE ROLE KEY)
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
    sp.id,
    sp.full_name,
    sp.grade,
    u.email::text,
    coalesce(ur.role, 'student')::text as role,
    sp.created_at,
    sp.updated_at
  from public.student_profiles sp
  join auth.users u on u.id = sp.id
  left join public.user_roles ur on ur.user_id = sp.id
  where coalesce(ur.role, 'student') = 'student'
  order by sp.created_at desc;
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
    sp.id,
    sp.full_name,
    sp.grade,
    u.email::text,
    coalesce(ur.role, 'student')::text as role,
    sp.created_at,
    sp.updated_at
  from public.student_profiles sp
  join auth.users u on u.id = sp.id
  left join public.user_roles ur on ur.user_id = sp.id
  where sp.id = target_user_id
    and coalesce(ur.role, 'student') = 'student';
end;
$$;

grant execute on function public.admin_get_student(uuid) to authenticated;

-- ============================================================
-- 5. CONTOH SQL AMAN UNTUK MENETAPKAN AKUN ADMIN BERDASARKAN EMAIL
-- ============================================================
-- Jalankan query berikut secara manual di Supabase SQL Editor setelah akun mendaftar.
-- Ganti 'admin@sekolah.sch.id' dengan email akun yang ingin dijadikan Admin.
--
-- insert into public.user_roles (user_id, role, updated_at)
-- select id, 'admin', now()
-- from auth.users
-- where lower(email) = lower('admin@sekolah.sch.id')
-- on conflict (user_id)
-- do update set role = 'admin', updated_at = now();
