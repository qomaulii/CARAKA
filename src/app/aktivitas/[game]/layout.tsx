import type { ReactNode } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import StudentProfileProvider, {
  type StudentGrade,
} from "@/components/StudentProfileProvider";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ game: string }>;
};

export default function StudentActivityLayout({ children, params }: LayoutProps) {
  // PERUBAHAN: Suspense memisahkan pemeriksaan autentikasi yang bersifat per-permintaan.
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-screen items-center justify-center text-sm text-[#65828B]"
          role="status"
        >
          Memeriksa akun siswa...
        </div>
      }
    >
      <StudentActivityGate params={params}>{children}</StudentActivityGate>
    </Suspense>
  );
}

async function StudentActivityGate({ children, params }: LayoutProps) {
  const { game } = await params;
  const targetPath = `/aktivitas/${encodeURIComponent(game)}`;

  if (!["knowledge", "creativity", "self-expression"].includes(game)) {
    notFound();
  }

  // PERUBAHAN: Jika Supabase belum disiapkan, jangan izinkan aktivitas berjalan tanpa autentikasi.
  if (!isSupabaseConfigured()) {
    redirect(`/masuk?next=${encodeURIComponent(targetPath)}`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // PERUBAHAN: Pemeriksaan di server melindungi akses melalui URL langsung.
  if (!user) {
    redirect(`/masuk?next=${encodeURIComponent(targetPath)}`);
  }

  const { data: profile, error } = await supabase
    .from("student_profiles")
    .select("id, full_name, grade")
    .eq("id", user.id)
    .maybeSingle();

  const numericGrade =
    profile?.grade !== null && profile?.grade !== undefined
      ? Number(profile.grade)
      : null;

  if (
    error ||
    !profile ||
    numericGrade === null ||
    ![3, 4, 5, 6].includes(numericGrade)
  ) {
    return (
      <main className="min-h-screen bg-[#F7FBFC]">
        <SiteHeader />
        <section className="mx-auto flex max-w-3xl justify-center px-5 py-14 sm:px-8">
          <div className="w-full rounded-3xl border border-[#DCEBF0] bg-white p-6 text-center shadow-sm sm:p-9">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF8E8]">
              <i
                className="bi bi-person-vcard text-2xl text-[#94651B]"
                aria-hidden="true"
              />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-[#0C3846]">
              Lengkapi kelas terlebih dahulu
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#65828B]">
              Aktivitas ini menyesuaikan soal dan materi berdasarkan kelas siswa
              (Kelas 3, 4, 5, atau 6). Silakan lengkapi pilihan kelas pada
              halaman Edit Biodata sebelum memulai.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href={`/profil?next=${encodeURIComponent(targetPath)}&reason=grade-required`}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387]"
              >
                Lengkapi Kelas di Edit Biodata
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
              <Link
                href="/aktivitas"
                className="inline-flex min-h-12 items-center rounded-xl border border-[#DCEBF0] bg-white px-6 py-3 text-sm font-semibold text-[#0C3846] transition hover:border-[#9FD3E3]"
              >
                Kembali ke dashboard siswa
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <StudentProfileProvider
      profile={{
        userId: user.id,
        fullName: String(profile.full_name),
        grade: numericGrade as StudentGrade,
      }}
    >
      {children}
    </StudentProfileProvider>
  );
}
