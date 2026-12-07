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
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default function LoginPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7FAFB] text-sm text-[#4E6B75]">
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
  const nextPath = safeRedirectPath(params.next);

  if (params.error !== "confirmation") {
    const authContext = await getAuthenticatedContext();
    if (authContext) {
      redirect(resolvePostLoginRedirect(authContext.role, params.next));
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFB]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="grid overflow-hidden rounded-xl border border-[#D5E4E9] bg-white lg:grid-cols-12">
            {/* Panel Orientasi */}
            <aside className="flex flex-col justify-between bg-[#0C3846] p-7 text-white sm:p-10 lg:col-span-5 lg:p-12">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#9FD3E3] uppercase">
                  Akses Akun CARAKA
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  Lanjutkan sesi belajarmu.
                </h1>
                <p className="mt-4 text-sm leading-7 text-[#D4EAF0] sm:text-base">
                  Masuk menggunakan akun siswa atau administrator untuk
                  mengakses aktivitas Knowledge, Creativity, dan Self-Expression
                  beserta riwayat perkembangan belajar.
                </p>
              </div>

              <div className="mt-10 border-t border-white/15 pt-6">
                <p className="text-xs font-semibold text-[#9FD3E3] uppercase">
                  Belum memiliki akun?
                </p>
                <p className="mt-2 text-sm text-[#D4EAF0]">
                  Daftarkan akun siswa baru untuk mulai menyimpan progres dan
                  penyesuaian tingkat kesulitan.
                </p>
                <Link
                  href="/daftar"
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-white/25 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Buat akun siswa
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </aside>

            {/* Panel Formulir */}
            <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="max-w-lg">
                <h2 className="text-2xl font-bold tracking-tight text-[#0C3846]">
                  Masuk ke CARAKA
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#4E6B75]">
                  Masukkan email dan password akun CARAKA yang sudah terdaftar.
                </p>

                {params.error === "confirmation" && (
                  <p
                    role="alert"
                    className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
                  >
                    Verifikasi akun belum berhasil. Silakan coba kembali atau
                    periksa tautan pada email.
                  </p>
                )}

                <div className="mt-7">
                  <LoginForm nextPath={nextPath} />
                </div>

                <div className="mt-8 border-t border-[#D5E4E9] pt-5">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E6B75] transition hover:text-[#0C3846]"
                  >
                    <i className="bi bi-arrow-left" aria-hidden="true" />
                    Kembali ke beranda
                  </Link>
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
