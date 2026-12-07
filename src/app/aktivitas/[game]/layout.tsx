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
      <div className="flex min-h-screen flex-col bg-[#F7FAFB]">
        <SiteHeader />
        <main id="main-content" className="flex-1">
          <section className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 lg:px-12">
            <div className="grid overflow-hidden rounded-xl border border-[#D5E4E9] bg-white lg:grid-cols-12">
              <div className="bg-[#FDF6E9] p-7 sm:p-10 lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-[#94651B] uppercase">
                  Kalibrasi Jenjang Diperlukan
                </p>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                  Lengkapi kelas terlebih dahulu
                </h1>
                <p className="mt-3 text-sm leading-7 text-[#76551B]">
                  Aktivitas CARAKA menyesuaikan soal, stimulus visual, dan skenario
                  berdasarkan kelas siswa (Kelas 3, 4, 5, atau 6).
                </p>
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
                <p className="text-sm leading-7 text-[#4E6B75]">
                  Silakan pilih kelasmu pada halaman Edit Biodata sebelum memulai
                  sesi latihan agar tingkat kesulitan sesuai dengan jenjang belajarmu.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/profil?next=${encodeURIComponent(targetPath)}&reason=grade-required`}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0C3846] px-6 text-sm font-semibold text-white transition hover:bg-[#1A5568]"
                  >
                    Lengkapi Kelas di Edit Biodata
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/aktivitas"
                    className="inline-flex h-11 items-center rounded-lg border border-[#D5E4E9] bg-white px-6 text-sm font-semibold text-[#0C3846] transition hover:border-[#2A7387]"
                  >
                    Kembali ke ruang aktivitas
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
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
