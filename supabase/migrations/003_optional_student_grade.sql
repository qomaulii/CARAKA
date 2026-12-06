-- CARAKA Migration 003: Kelas siswa bersifat opsional saat registrasi dan dapat diubah pada Edit Biodata.
-- Aman dijalankan berulang kali (idempotent) melalui Supabase Dashboard > SQL Editor.
-- Tidak menghapus data lama maupun mengubah role Admin yang sudah ada.

-- ============================================================
-- 1. IZINKAN KOLOM GRADE BERNILAI NULL PADA student_profiles
-- ============================================================

alter table public.student_profiles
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
      and t.relname = 'student_profiles'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%grade%'
  loop
    execute format('alter table public.student_profiles drop constraint if exists %I', constraint_name);
  end loop;
end;
$$;

alter table public.student_profiles
  add constraint student_profiles_grade_check
  check (grade is null or grade between 3 and 6);

-- ============================================================
-- 2. PEMBARUAN TRIGGER REGISTRASI (TANPA MEWAJIBKAN GRADE)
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
  -- Registrasi publik selalu mendapat role 'student' dan tidak menimpa role yang sudah ada.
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

-- ============================================================
-- 3. PEMBARUAN FUNGSI ADMIN AGAR MENDUKUNG KELAS NULL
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
