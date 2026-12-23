import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RegisterForm from "@/components/auth/RegisterForm";
import { safeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun siswa untuk menggunakan aktivitas pembelajaran CARAKA.",
};

type PageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default function RegisterPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7FBFC] text-sm text-[#4E6B75]">
          Menyiapkan halaman pendaftaran...
        </div>
      }
    >
      <RegisterPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterPageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next, "/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC]">
      <SiteHeader />

      <main id="main-content" className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-8 sm:py-12">
        {/* PERUBAHAN: latar glass yang sama dengan halaman login. */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#C8E8F0]/65 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#FFF3D9]/75 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute right-[12%] top-[12%] h-36 w-36 rounded-full border border-[#2A7387]/10" />

        <section className="hero-enter relative z-10 w-full max-w-[520px] rounded-[28px] border border-white/85 bg-white/78 p-6 shadow-[0_24px_70px_rgba(12,56,70,0.12)] backdrop-blur-2xl sm:p-9">
          <div className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DCEBF0] bg-[#F7FBFC]/85 px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#2A7387]">
              <i className="bi bi-person-plus" aria-hidden="true" /> AKUN SISWA
            </span>
            <h1 className="mt-5 text-[28px] font-bold leading-tight tracking-[-0.035em] text-[#0C3846] sm:text-[32px]">
              Buat akun siswa
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#65828B]">
              Mulai perjalanan belajar bersama CARAKA.
            </p>
          </div>

          <RegisterForm nextPath={nextPath} />

          <div className="mt-6 border-t border-[#DCEBF0] pt-4">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#65828B] transition hover:text-[#0C3846]">
              <i className="bi bi-arrow-left" aria-hidden="true" /> Kembali ke beranda
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
