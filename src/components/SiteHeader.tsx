"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import AuthHeaderActions from "@/components/auth/AuthHeaderActions";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Aktivitas", href: "/aktivitas" },
  { label: "Tentang", href: "/tentang" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#DCEBF0] bg-[#F7FBFC]/90 backdrop-blur-md transition-[background-color,backdrop-filter,border-color] duration-[400ms]">
      <div className="container-caraka relative">
        <a href="#main-content" className="skip-link">
          Langsung ke konten
        </a>

        <div className="flex h-[74px] items-center justify-between gap-4">
          {/* Kiri: Logo CARAKA */}
          <Link
            href="/"
            className="shrink-0"
            onClick={() => setMenuOpen(false)}
            aria-label="CARAKA, kembali ke beranda"
          >
            <Image
              src="/images/caraka-logo.png"
              alt="CARAKA"
              width={180}
              height={70}
              priority
              className="h-auto w-[124px] object-contain sm:w-[140px]"
            />
          </Link>

          {/* Tengah: Navigasi horizontal dengan indikator garis pendek */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-8 md:flex"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-2 text-[15px] transition-colors duration-[400ms] ${
                    active
                      ? "font-semibold text-[#0C3846]"
                      : "font-medium text-[#65828B] hover:text-[#0C3846]"
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-[#2A7387] transition-all duration-[400ms] ${
                      active ? "w-5 opacity-100" : "w-0 opacity-0 group-hover:w-3 group-hover:opacity-50"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Kanan: Masuk / Daftar / Status Akun */}
          <div className="hidden items-center gap-2.5 md:flex">
            <AuthHeaderActions />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DCEBF0] bg-white/80 text-[#0C3846] transition hover:bg-[#E4F4F8] md:hidden"
          >
            <i
              className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"} text-xl`}
              aria-hidden="true"
            />
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Navigasi seluler"
            className="border-t border-[#DCEBF0] py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded-lg px-4 text-[15px] ${
                    isActive(item.href)
                      ? "bg-[#E4F4F8] font-semibold text-[#0C3846]"
                      : "font-medium text-[#65828B] hover:bg-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#DCEBF0] pt-3">
                <AuthHeaderActions onNavigate={() => setMenuOpen(false)} />
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
