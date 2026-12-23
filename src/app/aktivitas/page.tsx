import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ActivityHistory from "@/components/ActivityHistory";
import ActivityCard from "@/components/ActivityCard";
import RevealOnScroll from "@/components/RevealOnScroll";
import { activities } from "@/data/activities";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Aktivitas",
  description:
    "Jelajahi aktivitas Knowledge, Creativity, dan Self-Expression di CARAKA.",
};

async function ActivityStatusNotice() {
  const auth = await getAuthenticatedContext();

  if (auth) return null;

  return (
    <div className="glass-card mt-8 flex flex-col gap-4 rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_16px_42px_-30px_rgba(12,56,70,0.25)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4F4F8] text-[#2A7387]">
          <i className="bi bi-person-lock text-lg" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold text-[#0C3846]">Masuk untuk memulai aktivitas</p>
          <p className="mt-1 text-sm leading-6 text-[#65828B]">Belum memiliki akun siswa? Daftar terlebih dahulu, lalu pilih aktivitas yang ingin kamu coba.</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
        <Link href="/masuk?next=%2Faktivitas" className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0C3846] px-4 text-xs font-bold text-white transition duration-[350ms] hover:bg-[#2A7387]">Masuk</Link>
        <Link href="/daftar?next=%2Faktivitas" className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCEBF0] bg-white/85 px-4 text-xs font-bold text-[#0C3846] transition duration-[350ms] hover:border-[#2A7387]">Buat akun</Link>
      </div>
    </div>
  );
}

async function AktivitasPageContent() {
  const auth = await getAuthenticatedContext();
  if (auth?.role === "student") redirect("/dashboard/aktivitas");

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC] text-[#0C3846]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-[350px] w-[350px] rounded-full bg-[#E4F4F8]/80 blur-3xl"
          />
          <div className="container-caraka relative py-12 sm:py-16 lg:py-20">
            <RevealOnScroll className="max-w-3xl">
              <p className="text-xs font-bold tracking-[0.15em] text-[#2A7387] uppercase">
                RUANG UNTUK MENJELAJAH
              </p>
              <h1 className="mt-4 text-3xl leading-[1.12] font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-5xl">
                Pilih hal yang ingin kamu coba.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#65828B] sm:text-lg">
                Jelajahi tiga aktivitas CARAKA dan mulai dari kegiatan yang
                paling menarik perhatianmu.
              </p>
            </RevealOnScroll>

            <Suspense fallback={null}>
              <ActivityStatusNotice />
            </Suspense>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#E4F4F8]/35 py-12 sm:py-14 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-0 h-[300px] w-[300px] rounded-full bg-[#FFF3D9]/45 blur-3xl"
          />
          <div className="container-caraka relative">
            {/* Dua aktivitas pertama sejajar; Self-Expression menempati baris penuh. */}
            <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  id={activity.id}
                  className={`scroll-mt-28 ${activity.id === "self-expression" ? "lg:col-span-2" : ""}`}
                >
                  <RevealOnScroll delayMs={activity.id === "knowledge" ? 0 : activity.id === "creativity" ? 110 : 220} className="h-full">
                    <ActivityCard activity={activity} />
                  </RevealOnScroll>
                </div>
              ))}
            </div>

            <ActivityHistory />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}


export default function AktivitasPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[55vh] items-center justify-center text-sm text-[#65828B]" role="status">Memuat aktivitas...</div>}>
      <AktivitasPageContent />
    </Suspense>
  );
}
