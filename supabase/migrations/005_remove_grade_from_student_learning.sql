-- CARAKA Migration 005: kelas bukan lagi atribut siswa atau penentu sesi adaptif.
-- Aman dijalankan berulang kali. Nilai historis tidak dihapus.

-- 1. Kolom grade pada profil dipertahankan sebagai legacy nullable agar data lama
--    dan fungsi database yang sudah terpasang tidak rusak. Aplikasi tidak lagi membacanya.
alter table public.student_profiles
  alter column grade drop not null;

comment on column public.student_profiles.grade is
  'Legacy field. Tidak digunakan sebagai profil siswa, filter materi, atau dasar adaptasi CARAKA.';

-- 2. Sesi baru tidak wajib menyimpan kelas. Riwayat lama tetap dipertahankan.
alter table public.learning_sessions
  alter column grade drop not null;

do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'learning_sessions'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%grade%'
  loop
    execute format(
      'alter table public.learning_sessions drop constraint if exists %I',
      constraint_name
    );
  end loop;
end;
$$;

alter table public.learning_sessions
  add constraint learning_sessions_grade_legacy_check
  check (grade is null or grade between 3 and 6);

comment on column public.learning_sessions.grade is
  'Legacy field. Sesi baru menyimpan NULL; adaptasi tidak menggunakan kelas siswa.';

drop index if exists public.idx_student_profiles_grade;
drop index if exists public.idx_learning_sessions_grade_activity_completed;

-- 3. Registrasi baru hanya membuat profil nama. Grade tidak lagi dibaca dari user metadata.
create or replace function public.handle_new_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text;
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id) do nothing;

  profile_name := nullif(trim(new.raw_user_meta_data ->> 'full_name'), '');

  if profile_name is not null then
    insert into public.student_profiles (id, full_name)
    values (new.id, profile_name)
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

comment on column public.student_profiles.grade is
  'Legacy field. Tidak digunakan dalam alur pengguna CARAKA versi tanpa kelas.';
-- 4. Hentikan pengiriman atribut grade melalui RPC Admin.
--    Fungsi lama dihapus karena bentuk RETURNS TABLE berubah.
drop function if exists public.admin_list_students();
create function public.admin_list_students()
returns table (
  id uuid,
  full_name text,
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

revoke all on function public.admin_list_students() from public, anon;
grant execute on function public.admin_list_students() to authenticated;

drop function if exists public.admin_get_student(uuid);
create function public.admin_get_student(target_user_id uuid)
returns table (
  id uuid,
  full_name text,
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

revoke all on function public.admin_get_student(uuid) from public, anon;
grant execute on function public.admin_get_student(uuid) to authenticated;

-- Perbarui cache skema PostgREST setelah bentuk RPC Admin berubah.
notify pgrst, 'reload schema';
