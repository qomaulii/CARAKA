import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ActivityHistory from "@/components/ActivityHistory";
import ActivityCard from "@/components/ActivityCard";
import { activities } from "@/data/activities";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Aktivitas",
  description:
    "Jelajahi aktivitas Knowledge, Creativity, dan Self-Expression di CARAKA.",
};

async function StudentGradeNoticeBanner() {
  const auth = await getAuthenticatedContext();
  if (!auth || auth.role !== "student") {
    return null;
  }

  const { data: profile } = await auth.supabase
    .from("student_profiles")
    .select("grade")
    .eq("id", auth.user.id)
    .maybeSingle();

  const hasValidGrade =
    profile?.grade !== null &&
    profile?.grade !== undefined &&
    [3, 4, 5, 6].includes(Number(profile.grade));

  if (hasValidGrade) {
    return null;
  }

  return (
    <div
      role="status"
      className="mt-8 flex flex-col gap-4 rounded-xl border border-[#E7D6A9] bg-[#FDF6E9] p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <i
          className="bi bi-exclamation-circle mt-0.5 text-xl text-[#94651B]"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-bold text-[#0C3846]">
            Kelas belum dilengkapi pada biodata siswa
          </p>
          <p className="mt-1 text-xs leading-5 text-[#76551B]">
            Kamu dapat melihat aktivitas sekarang, tetapi silakan lengkapi kelas
            (3–6) pada Edit Biodata sebelum memulai latihan agar materi sesuai
            jenjangmu.
          </p>
        </div>
      </div>

      <Link
        href="/profil?next=/aktivitas"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0C3846] px-4 text-xs font-semibold text-white transition hover:bg-[#1A5568]"
      >
        Lengkapi di Edit Biodata
        <i className="bi bi-arrow-right" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function AktivitasPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFB]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="border-b border-[#D5E4E9] bg-white">
          <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#2A7387] uppercase">
                  Ruang Belajar Siswa
                </p>
                <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-5xl">
                  Pilih aktivitas belajarmu.
                </h1>
                <p className="mt-3 text-base leading-7 text-[#4E6B75]">
                  Setiap aktivitas dirancang untuk melatih pemahaman, kreativitas
                  visual, dan keberanian menyampaikan gagasan sesuai jenjang kelas.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/profil"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D5E4E9] bg-[#F7FAFB] px-4 text-sm font-semibold text-[#0C3846] transition hover:border-[#2A7387] hover:bg-white"
                >
                  <i className="bi bi-person-vcard" aria-hidden="true" />
                  Edit Biodata
                </Link>
              </div>
            </div>

            <Suspense fallback={null}>
              <StudentGradeNoticeBanner />
            </Suspense>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => (
              <div key={activity.id} id={activity.id} className="scroll-mt-24">
                <ActivityCard activity={activity} />
              </div>
            ))}
          </div>

          <ActivityHistory />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
