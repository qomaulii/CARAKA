"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { usePersistentBooleanPreference } from "@/lib/usePersistentBooleanPreference";
import { createClient } from "@/lib/supabase/client";
import SessionSyncOnMount from "@/components/student/SessionSyncOnMount";

type NavigationItem = { label: string; href: string; icon: string };

// PERUBAHAN: sidebar siswa dibatasi menjadi lima menu utama.
const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "bi-grid-1x2" },
  { label: "Aktivitas", href: "/dashboard/aktivitas", icon: "bi-compass" },
  { label: "Riwayat belajar", href: "/dashboard/riwayat", icon: "bi-clock-history" },
  { label: "Laporan hasil", href: "/dashboard/hasil", icon: "bi-graph-up-arrow" },
  { label: "Pengaturan", href: "/dashboard/pengaturan", icon: "bi-gear" },
];

function getPageTitle(pathname: string) {
  if (pathname.startsWith("/aktivitas/knowledge")) return "Knowledge";
  if (pathname.startsWith("/aktivitas/creativity")) return "Creativity";
  if (pathname.startsWith("/aktivitas/self-expression")) return "Self-Expression";
  if (pathname.startsWith("/dashboard/aktivitas")) return "Aktivitas";
  if (pathname.startsWith("/dashboard/riwayat")) return "Riwayat belajar";
  if (pathname.startsWith("/dashboard/hasil")) return "Laporan hasil";
  if (pathname.startsWith("/dashboard/pengaturan/biodata")) return "Edit biodata";
  if (pathname.startsWith("/dashboard/pengaturan/wali")) return "Data wali";
  if (pathname.startsWith("/dashboard/pengaturan/keamanan")) return "Keamanan akun";
  if (pathname.startsWith("/dashboard/pengaturan/tentang")) return "Tentang CARAKA";
  if (pathname.startsWith("/dashboard/pengaturan/panduan")) return "Panduan penggunaan";
  if (pathname.startsWith("/dashboard/pengaturan/masukan")) return "Kirim masukan";
  if (pathname.startsWith("/dashboard/pengaturan")) return "Pengaturan";
  return "Dashboard";
}

function Avatar({ name, avatarUrl, compact = false }: { name: string; avatarUrl?: string | null; compact?: boolean }) {
  const initial = name.trim().charAt(0).toUpperCase() || "S";
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E4F4F8] font-bold text-[#2A7387] ${compact ? "h-9 w-9 text-[12px]" : "h-9 w-9 text-[13px]"}`}>
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt={`Foto profil ${name}`} className="h-full w-full object-cover" />
      ) : initial}
    </span>
  );
}

export default function StudentShell({
  studentName,
  email,
  avatarUrl,
  userId,
  children,
}: {
  studentName: string;
  email: string;
  avatarUrl?: string | null;
  userId: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  // PERUBAHAN: preferensi sidebar siswa dibaca dan disimpan melalui custom Hook.
  const [sidebarCollapsed, setSidebarCollapsed] =
    usePersistentBooleanPreference("caraka:ui:student-sidebar-collapsed");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const isGameRoute = pathname.startsWith("/aktivitas/");
  const pageTitle = getPageTitle(pathname);
  const studentInitial = studentName.trim().charAt(0).toUpperCase() || "S";

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === href;
    if (href === "/dashboard/aktivitas") {
      return pathname === href || pathname.startsWith(`${href}/`) || isGameRoute;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleSignOut() {
    setSignOutError("");
    setIsSigningOut(true);
    const { error } = await createClient().auth.signOut({ scope: "local" });
    setIsSigningOut(false);
    if (error) {
      setSignOutError("Belum berhasil keluar. Periksa koneksi, lalu coba kembali.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  function renderItems(compact: boolean) {
    return navigationItems.map((item) => {
      const active = isActive(item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          aria-current={active ? "page" : undefined}
          aria-label={compact ? item.label : undefined}
          title={compact ? item.label : undefined}
          className={`group flex min-h-[42px] items-center rounded-xl border transition-[background-color,border-color,color,box-shadow] duration-300 ${compact ? "justify-center px-2" : "gap-3 px-3"} ${active ? "border-white/95 bg-white/92 font-semibold text-[#0C3846] shadow-[0_5px_18px_rgba(12,56,70,0.07)]" : "border-transparent font-medium text-[#5F7780] hover:border-white/80 hover:bg-white/65 hover:text-[#0C3846]"}`}
        >
          <i className={`bi ${item.icon} shrink-0 text-[16px] ${active ? "text-[#2A7387]" : "text-[#849AA1]"}`} aria-hidden="true" />
          {!compact && <span className="min-w-0 flex-1 truncate text-[12px]">{item.label}</span>}
          {!compact && active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#EF6847]" />}
        </Link>
      );
    });
  }

  function renderSidebarContent(compact: boolean) {
    return (
      <>
        <div className={`border-b border-[#DCEBF0]/80 ${compact ? "px-2 pb-4 pt-5" : "px-4 pb-4 pt-5"}`}>
          <Link href="/dashboard" aria-label="Dashboard CARAKA" title="Dashboard CARAKA" onClick={() => setMobileOpen(false)} className={`flex ${compact ? "justify-center" : "justify-start"}`}>
            <Image src="/images/caraka-logo.png" alt="CARAKA" width={160} height={64} priority className={compact ? "h-auto w-[54px] object-contain" : "h-auto w-[122px] object-contain"} />
          </Link>
          <div title={compact ? `${studentName} · ${email}` : undefined} className={`mt-4 flex items-center rounded-xl border border-white/90 bg-white/76 shadow-[0_5px_18px_rgba(12,56,70,0.045)] ${compact ? "justify-center p-1.5" : "gap-2.5 px-2.5 py-2"}`}>
            <Avatar name={studentName} avatarUrl={avatarUrl} compact={compact} />
            {!compact && (
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold text-[#0C3846]">{studentName || "Siswa CARAKA"}</span>
                <span className="mt-0.5 block truncate text-[10px] text-[#81969D]">{email}</span>
              </span>
            )}
          </div>
        </div>

        <nav aria-label="Navigasi siswa" className={`min-h-0 flex-1 space-y-1 overflow-y-auto py-4 ${compact ? "px-2" : "px-3"}`}>
          {renderItems(compact)}
        </nav>

        <div className={`border-t border-[#DCEBF0]/80 ${compact ? "space-y-2 p-2" : "space-y-1.5 p-3"}`}>
          {signOutError && !compact && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[10px] leading-4 text-red-700">{signOutError}</p>}
          <button type="button" onClick={handleSignOut} disabled={isSigningOut} aria-label={isSigningOut ? "Sedang keluar" : "Keluar"} title={compact ? "Keluar" : undefined} className={`flex min-h-[38px] w-full items-center rounded-xl border border-[#F1D6D1] bg-[#FFF8F6]/90 text-left text-[11px] font-semibold text-[#B34D3C] transition duration-300 hover:border-[#E9B8AF] hover:bg-[#FFF0EC] disabled:opacity-60 ${compact ? "justify-center px-2" : "gap-3 px-3"}`}>
            <i className="bi bi-box-arrow-left shrink-0 text-[15px]" aria-hidden="true" />
            {!compact && <span>{isSigningOut ? "Keluar..." : "Keluar"}</span>}
          </button>
          {!compact && <p className="px-1 pt-1 text-[8px] text-[#9AADB3]">© 2026 CARAKA</p>}
        </div>
      </>
    );
  }

  return (
    <>
      <SessionSyncOnMount userId={userId} />
      <div className={`student-workspace min-h-screen text-[#0C3846] lg:grid ${sidebarCollapsed ? "lg:grid-cols-[76px_minmax(0,1fr)]" : "lg:grid-cols-[248px_minmax(0,1fr)]"}`} style={{ background: "radial-gradient(circle at 92% 4%, rgba(200,232,240,0.38), transparent 27%), linear-gradient(135deg, #F7FBFC 0%, #F3F9FA 55%, #FFF9EF 100%)" }}>
        <aside className={`sticky top-0 z-30 hidden h-screen flex-col border-r border-white/85 bg-[#F7FBFC]/88 shadow-[8px_0_28px_rgba(12,56,70,0.025)] backdrop-blur-2xl transition-[width] duration-300 ease-out lg:flex ${sidebarCollapsed ? "w-[76px]" : "w-[248px]"}`}>
          {renderSidebarContent(sidebarCollapsed)}
        </aside>

        <div className="flex min-h-screen min-w-0 flex-col">
          <header className="sticky top-0 z-40 flex h-[60px] shrink-0 items-center justify-between border-b border-white/85 bg-[#F7FBFC]/88 px-4 backdrop-blur-2xl sm:px-5 lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => { if (window.matchMedia("(min-width: 1024px)").matches) setSidebarCollapsed((value) => !value); else setMobileOpen(true); }} aria-label="Buka atau tutup navigasi" title={sidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCEBF0] bg-white/78 text-[#365D68] shadow-sm transition hover:border-[#A9CDD6] hover:bg-white">
                <i className="bi bi-layout-sidebar-inset text-[16px]" aria-hidden="true" />
              </button>
              <Link href="/dashboard" aria-label="Dashboard CARAKA" className="lg:hidden">
                <Image src="/images/caraka-logo.png" alt="CARAKA" width={132} height={52} priority className="h-auto w-[94px] object-contain" />
              </Link>
              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-[12px] font-semibold text-[#173F4B]">{pageTitle}</p>
                <p className="text-[9px] text-[#8A9EA5]">Ruang siswa CARAKA</p>
              </div>
            </div>
            <div className="ml-3 flex shrink-0 items-center gap-2">
              <span className="hidden max-w-[180px] truncate text-[10px] font-medium text-[#718991] sm:inline">{studentName}</span>
              <Link href="/dashboard/pengaturan/biodata" aria-label="Edit biodata" title="Edit biodata" className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white bg-white/85 text-[10px] font-bold text-[#2A7387] shadow-sm transition hover:border-[#A9CDD6]">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : studentInitial}
              </Link>
            </div>
          </header>

          {mobileOpen && (
            <div className="fixed inset-0 z-[60] lg:hidden">
              <button type="button" className="absolute inset-0 bg-[#0C3846]/30 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} aria-label="Tutup menu" />
              <aside className="absolute bottom-0 left-0 top-0 flex w-[min(86vw,280px)] flex-col border-r border-white/90 bg-[#F7FBFC]/96 shadow-2xl backdrop-blur-2xl">{renderSidebarContent(false)}</aside>
            </div>
          )}

          <div id="main-content" className={`student-workspace-content min-w-0 flex-1 ${isGameRoute ? "px-0 py-0" : "px-4 py-5 sm:px-5 sm:py-6 xl:px-7"}`}>
            <div className={isGameRoute ? "w-full" : "mx-auto w-full max-w-[1240px]"}>{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}
