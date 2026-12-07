"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const adminNavItems = [
  { label: "Ringkasan", href: "/admin", icon: "bi-grid-1x2" },
  { label: "Manajemen Siswa", href: "/admin/siswa", icon: "bi-people" },
  {
    label: "Hasil Pembelajaran",
    href: "/admin/hasil-pembelajaran",
    icon: "bi-journal-check",
  },
  { label: "Statistik & Adaptasi", href: "/admin/statistik", icon: "bi-bar-chart" },
];

export default function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    setSigningOut(true);
    const { error } = await createClient().auth.signOut();
    setSigningOut(false);
    if (!error) {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAFB] text-[#0C3846]">
      <header className="sticky top-0 z-40 border-b border-[#D5E4E9] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="shrink-0"
              aria-label="Dashboard Admin CARAKA"
            >
              <Image
                src="/images/caraka-logo.png"
                alt="CARAKA"
                width={150}
                height={58}
                priority
                className="h-auto w-[124px] object-contain sm:w-[140px]"
              />
            </Link>
            <span className="rounded-md bg-[#0C3846] px-2.5 py-1 text-xs font-bold tracking-wide text-white">
              Admin
            </span>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <span className="rounded-lg bg-[#F7FAFB] px-3 py-2 text-xs font-medium text-[#4E6B75]">
              {adminEmail}
            </span>
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg border border-[#D5E4E9] bg-white px-3.5 text-xs font-semibold text-[#0C3846] transition hover:border-[#2A7387]"
            >
              Beranda CARAKA
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex h-9 items-center rounded-lg border border-[#D5E4E9] bg-white px-3.5 text-xs font-semibold text-[#4E6B75] transition hover:border-red-300 hover:text-red-700 disabled:opacity-60"
            >
              {signingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Tutup menu admin" : "Buka menu admin"}
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#D5E4E9] text-[#0C3846] transition hover:bg-[#EBF4F7] md:hidden"
          >
            <i
              className={`bi ${mobileMenuOpen ? "bi-x-lg" : "bi-list"} text-xl`}
              aria-hidden="true"
            />
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi admin seluler"
            className="border-t border-[#DCEBF0] bg-white px-5 py-4 md:hidden"
          >
            <div className="flex flex-col gap-2">
              {adminNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                    isActive(item.href)
                      ? "bg-[#E4F4F8] font-bold text-[#0C3846]"
                      : "font-medium text-[#65828B] hover:bg-[#F7FBFC]"
                  }`}
                >
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 border-t border-[#DCEBF0] pt-3">
                <p className="px-2 text-xs text-[#65828B]">{adminEmail}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl border border-[#DCEBF0] px-3.5 py-2 text-xs font-semibold text-[#0C3846]"
                  >
                    Beranda CARAKA
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="rounded-xl border border-[#DCEBF0] px-3.5 py-2 text-xs font-semibold text-[#65828B]"
                  >
                    {signingOut ? "Keluar..." : "Keluar"}
                  </button>
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:px-10 lg:py-8">
        <aside className="hidden lg:block">
          <nav
            aria-label="Menu Dashboard Admin"
            className="sticky top-24 space-y-1 rounded-xl border border-[#D5E4E9] bg-white p-3"
          >
            <p className="px-3 py-2 text-[11px] font-bold tracking-wider text-[#4E6B75] uppercase">
              Navigasi Admin
            </p>
            {adminNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition ${
                  isActive(item.href)
                    ? "bg-[#EBF4F7] font-semibold text-[#0C3846]"
                    : "font-medium text-[#4E6B75] hover:bg-[#F7FAFB] hover:text-[#0C3846]"
                }`}
              >
                <i
                  className={`bi ${item.icon} text-base ${
                    isActive(item.href) ? "text-[#2A7387]" : "text-[#65828B]"
                  }`}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Sub-nav horizontal untuk tablet (md) sebelum breakpoint lg */}
        <div className="min-w-0">
          <nav
            aria-label="Menu Dashboard Admin tablet"
            className="mb-5 hidden flex-wrap gap-2 md:flex lg:hidden"
          >
            {adminNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs transition ${
                  isActive(item.href)
                    ? "border-[#2A7387] bg-[#E4F4F8] font-bold text-[#0C3846]"
                    : "border-[#DCEBF0] bg-white font-medium text-[#65828B]"
                }`}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
