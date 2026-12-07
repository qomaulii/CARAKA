import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProfileForm, {
  type InitialStudentProfile,
} from "@/components/auth/ProfileForm";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { StudentGrade } from "@/components/StudentProfileProvider";

export const metadata: Metadata = {
  title: "Edit Biodata Siswa",
  description: "Kelola nama siswa dan kelas (opsional) pada profil CARAKA.",
};

type PageProps = {
  searchParams: Promise<{ next?: string; reason?: string }>;
};

export default function ProfilePage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7FAFB] text-sm text-[#4E6B75]">
          Memuat biodata siswa...
        </div>
      }
    >
      <ProfilePageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfilePageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const hasExplicitNext = Boolean(params.next);
  const nextPath = safeRedirectPath(params.next, "/aktivitas");

  if (!isSupabaseConfigured()) {
    redirect("/masuk");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/masuk?next=${encodeURIComponent(`/profil?next=${encodeURIComponent(nextPath)}`)}`,
    );
  }

  const { data } = await supabase
    .from("student_profiles")
    .select("full_name, grade")
    .eq("id", user.id)
    .maybeSingle();

  const rawGrade =
    data?.grade !== null && data?.grade !== undefined
      ? Number(data.grade)
      : null;
  const validGrade: StudentGrade | null =
    rawGrade !== null && [3, 4, 5, 6].includes(rawGrade)
      ? (rawGrade as StudentGrade)
      : null;

  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const initialProfile: InitialStudentProfile = {
    full_name: String(data?.full_name ?? metadataName ?? ""),
    grade: validGrade,
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFB]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="grid overflow-hidden rounded-xl border border-[#D5E4E9] bg-white lg:grid-cols-12">
            {/* Panel Konteks Biodata */}
            <aside className="flex flex-col justify-between border-b border-[#D5E4E9] bg-[#EBF4F7] p-7 sm:p-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-12">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#2A7387] uppercase">
                  Profil Belajar Siswa
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                  Edit Biodata Siswa
                </h1>
                <p className="mt-4 text-sm leading-7 text-[#4E6B75] sm:text-base">
                  Perbarui nama panggilan siswa dan pilih jenjang kelas (3–6)
                  agar soal Knowledge, stimulus Creativity, dan skenario
                  Self-Expression disesuaikan dengan tepat.
                </p>

                <dl className="mt-8 space-y-4 border-t border-[#D5E4E9] pt-6 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-[#4E6B75] uppercase">
                      Kelas 3 & 4
                    </dt>
                    <dd className="mt-1 text-[#0C3846]">
                      Stimulus visual lebih akrab dengan pertanyaan pemantik
                      yang membimbing pengamatan.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#4E6B75] uppercase">
                      Kelas 5 & 6
                    </dt>
                    <dd className="mt-1 text-[#0C3846]">
                      Tantangan analisis lebih mendalam untuk melatih penalaran
                      dan argumen mandiri.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-10 border-t border-[#D5E4E9] pt-6">
                <Link
                  href="/aktivitas"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] transition hover:text-[#2A7387]"
                >
                  <i className="bi bi-arrow-left" aria-hidden="true" />
                  Kembali ke ruang aktivitas
                </Link>
              </div>
            </aside>

            {/* Panel Formulir */}
            <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="max-w-lg">
                <h2 className="text-2xl font-bold tracking-tight text-[#0C3846]">
                  Informasi Siswa
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#4E6B75]">
                  Pastikan nama siswa dan jenjang kelas sudah sesuai sebelum
                  memulai sesi latihan.
                </p>

                {params.reason === "grade-required" && (
                  <div
                    role="status"
                    className="mt-5 rounded-lg border border-[#E7D6A9] bg-[#FDF6E9] p-4 text-sm leading-6 text-[#76551B]"
                  >
                    Pilih kelas terlebih dahulu (Kelas 3, 4, 5, atau 6) sebelum
                    memulai aktivitas agar materi dan tingkat kesulitan sesuai
                    dengan jenjangmu.
                  </div>
                )}

                <div className="mt-7">
                  <ProfileForm
                    userEmail={user.email ?? "Email tidak tersedia"}
                    userId={user.id}
                    initialProfile={initialProfile}
                    nextPath={nextPath}
                    hasExplicitNext={hasExplicitNext}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
