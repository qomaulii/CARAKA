-- CARAKA Migration 006: Biodata lengkap, persetujuan wali, foto profil, dan kotak masukan.
-- Jalankan setelah migration 004_guardian_profiles.sql dan 005_remove_grade_from_student_learning.sql.
-- Aman dijalankan berulang kali; data profil, wali, dan riwayat lama tidak dihapus.

-- ============================================================
-- 1. PERLUAS PROFIL SISWA
-- ============================================================

alter table public.student_profiles
  add column if not exists age smallint,
  add column if not exists avatar_path text;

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
      and pg_get_constraintdef(c.oid) ilike '%age%'
  loop
    execute format('alter table public.student_profiles drop constraint if exists %I', constraint_name);
  end loop;
end;
$$;

alter table public.student_profiles
  add constraint student_profiles_age_check
  check (age is null or age between 5 and 18);

comment on column public.student_profiles.age is
  'Usia siswa bersifat opsional dan tidak digunakan sebagai dasar adaptasi pembelajaran.';
comment on column public.student_profiles.avatar_path is
  'Path foto profil pada bucket privat student-avatars.';

-- ============================================================
-- 2. PREFERENSI PEMBERITAHUAN WALI
-- ============================================================

create table if not exists public.guardian_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  relationship text check (relationship is null or relationship in ('Ibu', 'Ayah', 'Wali', 'Lainnya')),
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guardian_profiles
  add column if not exists notification_opt_in boolean not null default false;

alter table public.guardian_profiles enable row level security;
revoke all on public.guardian_profiles from anon;
grant select, insert, update on public.guardian_profiles to authenticated;

drop policy if exists "Users can read their own guardian profile" on public.guardian_profiles;
create policy "Users can read their own guardian profile"
  on public.guardian_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own guardian profile" on public.guardian_profiles;
create policy "Users can create their own guardian profile"
  on public.guardian_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own guardian profile" on public.guardian_profiles;
create policy "Users can update their own guardian profile"
  on public.guardian_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ============================================================
-- 3. BUCKET FOTO PROFIL
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-avatars',
  'student-avatars',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Foto berada di bucket privat; hanya pemilik akun yang dapat membaca dan mengelola objeknya.
drop policy if exists "Student avatar images are publicly readable" on storage.objects;
drop policy if exists "Users can read their own student avatar" on storage.objects;
create policy "Users can read their own student avatar"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'student-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload their own student avatar" on storage.objects;
create policy "Users can upload their own student avatar"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'student-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update their own student avatar" on storage.objects;
create policy "Users can update their own student avatar"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'student-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'student-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own student avatar" on storage.objects;
create policy "Users can delete their own student avatar"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'student-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ============================================================
-- 4. KOTAK MASUKAN SISWA
-- ============================================================

create table if not exists public.student_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (category in ('saran', 'kendala', 'pengalaman', 'lainnya')),
  message text not null check (char_length(trim(message)) between 10 and 1500),
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_feedback_status_created
  on public.student_feedback (status, created_at desc);
create index if not exists idx_student_feedback_user_created
  on public.student_feedback (user_id, created_at desc);

alter table public.student_feedback enable row level security;
revoke all on public.student_feedback from anon;
grant insert, select on public.student_feedback to authenticated;
grant update (status, updated_at) on public.student_feedback to authenticated;

drop policy if exists "Students can submit their own feedback" on public.student_feedback;
create policy "Students can submit their own feedback"
  on public.student_feedback for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Admins can read student feedback" on public.student_feedback;
create policy "Admins can read student feedback"
  on public.student_feedback for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update student feedback status" on public.student_feedback;
create policy "Admins can update student feedback status"
  on public.student_feedback for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

notify pgrst, 'reload schema';
