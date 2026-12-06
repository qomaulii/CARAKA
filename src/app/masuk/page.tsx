import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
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
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-[#65828B]">Menyiapkan halaman masuk...</div>}>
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
    <main className="min-h-screen bg-[#F7FBFC]">
      <SiteHeader />
      <section className="mx-auto flex max-w-6xl justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className="w-full max-w-md rounded-3xl border border-[#DCEBF0] bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F4F8]">
            <i className="bi bi-person-lock text-2xl text-[#2A7387]" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-center text-2xl font-bold text-[#0C3846]">Masuk ke CARAKA</h1>
          <p className="mt-2 text-center text-sm leading-6 text-[#65828B]">
            Masuk menggunakan email dan password akun CARAKA yang sudah terdaftar.
          </p>
          {params.error === "confirmation" && (
            <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Verifikasi akun belum berhasil. Silakan coba kembali atau periksa tautan pada email.
            </p>
          )}
          <div className="mt-7">
            <LoginForm nextPath={nextPath} />
          </div>
          <Link href="/" className="mt-6 block text-center text-xs font-medium text-[#65828B] hover:text-[#0C3846]">
            Kembali ke beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
