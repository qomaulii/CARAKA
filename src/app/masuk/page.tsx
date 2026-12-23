import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LoginForm from "@/components/auth/LoginForm";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { resolvePostLoginRedirect } from "@/lib/auth/roles";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun CARAKA untuk melanjutkan aktivitas belajar.",
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string; registered?: string }>;
};

export default function LoginPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7FBFC] text-sm text-[#4E6B75]">
          Menyiapkan halaman masuk...
        </div>
      }
    >
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next, "/dashboard");

  if (params.error !== "confirmation") {
    const authContext = await getAuthenticatedContext();
    if (authContext) {
      redirect(resolvePostLoginRedirect(authContext.role, params.next));
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC]">
      <SiteHeader />

      <main id="main-content" className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-5 py-12 sm:px-8">
        {/* PERUBAHAN: dekorasi organik ringan menggantikan panel promosi gelap. */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-[#C8E8F0]/65 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-4 h-80 w-80 rounded-full bg-[#FFF3D9]/75 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute right-[14%] top-[16%] h-32 w-32 rounded-full border border-[#2A7387]/10" />

        <section className="hero-enter relative z-10 w-full max-w-[470px] rounded-[28px] border border-white/85 bg-white/78 p-6 shadow-[0_24px_70px_rgba(12,56,70,0.12)] backdrop-blur-2xl sm:p-9">
          <div className="mb-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DCEBF0] bg-[#F7FBFC]/85 px-3 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#2A7387]">
              <i className="bi bi-person-circle" aria-hidden="true" /> AKUN CARAKA
            </span>
            <h1 className="mt-5 text-[28px] font-bold leading-tight tracking-[-0.035em] text-[#0C3846] sm:text-[32px]">
              Masuk ke CARAKA
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#65828B]">
              Lanjutkan perjalanan belajarmu.
            </p>
          </div>

          {params.error === "confirmation" && (
            <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50/90 p-3 text-sm leading-5 text-red-700">
              Verifikasi belum berhasil. Periksa tautan pada email atau coba kembali.
            </p>
          )}
          {params.registered === "1" && (
            <p role="status" className="mb-5 rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-3 text-sm leading-5 text-[#27634B]">
              Pendaftaran berhasil. Masuk menggunakan email dan password yang baru dibuat.
            </p>
          )}

          <LoginForm nextPath={nextPath} />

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
