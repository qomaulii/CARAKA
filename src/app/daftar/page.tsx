import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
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
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-[#65828B]">Menyiapkan halaman pendaftaran...</div>}>
      <RegisterPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterPageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next);

  return (
    <main className="min-h-screen bg-[#F7FBFC]">
      <SiteHeader />
      <section className="mx-auto flex max-w-6xl justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-lg rounded-3xl border border-[#DCEBF0] bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F4F8]">
            <i className="bi bi-person-plus text-2xl text-[#2A7387]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-center text-2xl font-bold text-[#0C3846]">Buat akun siswa</h1>
          <p className="mt-2 text-center text-sm leading-6 text-[#65828B]">
            Daftar sebagai siswa untuk mengakses CARAKA. Pengaturan kelas dapat diisi atau diubah kapan saja melalui Edit Biodata.
          </p>
          <div className="mt-7">
            <RegisterForm nextPath={nextPath} />
          </div>
          <Link href="/" className="mt-6 block text-center text-xs font-medium text-[#65828B] hover:text-[#0C3846]">
            Kembali ke beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
