import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RegisterForm from "@/components/auth/RegisterForm";
import { safeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat profil siswa untuk menggunakan aktivitas pembelajaran CARAKA.",
};

type PageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default function RegisterPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7FAFB] text-sm text-[#4E6B75]">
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
  const nextPath = safeRedirectPath(params.next);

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
                  Pendaftaran Siswa Baru
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  Buat akun siswa CARAKA.
                </h1>
                <p className="mt-4 text-sm leading-7 text-[#D4EAF0] sm:text-base">
                  Akun siswa menyimpan riwayat sesi, kalibrasi jenjang kelas
                  (3–6), dan rekomendasi tingkat kesulitan adaptif di setiap
                  aktivitas.
                </p>

                <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-[#D4EAF0]">
                  <li className="flex items-start gap-2.5">
                    <i className="bi bi-check2 mt-0.5 text-[#9FD3E3]" aria-hidden="true" />
                    <span>Akses penuh ke Knowledge, Creativity, dan Self-Expression</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <i className="bi bi-check2 mt-0.5 text-[#9FD3E3]" aria-hidden="true" />
                    <span>Pengaturan kelas dapat diubah kapan saja di Edit Biodata</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 border-t border-white/15 pt-6">
                <p className="text-xs font-semibold text-[#9FD3E3] uppercase">
                  Sudah punya akun?
                </p>
                <Link
                  href="/masuk"
                  className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg border border-white/25 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Masuk ke akun
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </aside>

            {/* Panel Formulir */}
            <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="max-w-lg">
                <h2 className="text-2xl font-bold tracking-tight text-[#0C3846]">
                  Lengkapi data pendaftaran
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#4E6B75]">
                  Daftar sebagai siswa untuk mengakses CARAKA. Pengaturan kelas
                  dapat diisi atau diubah kapan saja melalui Edit Biodata.
                </p>

                <div className="mt-7">
                  <RegisterForm nextPath={nextPath} />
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
