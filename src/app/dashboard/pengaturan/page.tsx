import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth/server";
import StudentSignOutButton from "@/components/student/StudentSignOutButton";

export const metadata = { title: "Pengaturan" };

const settingsLinks = [
  {
    title: "Edit biodata",
    description: "Perbarui nama, email, usia, dan foto profil.",
    href: "/dashboard/pengaturan/biodata",
    icon: "bi-person-vcard",
  },
  {
    title: "Data orang tua / wali",
    description: "Kelola nama dan kontak wali serta persetujuan pemberitahuan.",
    href: "/dashboard/pengaturan/wali",
    icon: "bi-people",
  },
  {
    title: "Keamanan akun",
    description: "Ganti password untuk menjaga keamanan akun.",
    href: "/dashboard/pengaturan/keamanan",
    icon: "bi-shield-lock",
  },
  {
    title: "Tentang CARAKA",
    description: "Kenali cerita, tujuan, dan tim pengembang CARAKA.",
    href: "/dashboard/pengaturan/tentang",
    icon: "bi-stars",
  },
  {
    title: "Panduan penggunaan",
    description: "Pelajari cara menggunakan aktivitas dan membaca hasil belajar.",
    href: "/dashboard/pengaturan/panduan",
    icon: "bi-journal-text",
  },
  {
    title: "Kirim masukan",
    description: "Sampaikan saran atau kendala kepada Admin CARAKA.",
    href: "/dashboard/pengaturan/masukan",
    icon: "bi-chat-left-text",
  },
];

// PERUBAHAN: Seluruh akses request-time dipindahkan ke Server Component
// yang dirender di dalam Suspense agar kompatibel dengan Cache Components.
async function AccountSettingsContent() {
  await connection();

  const context = await getAuthenticatedContext();
  if (!context) return null;

  const { data: profile } = await context.supabase
    .from("student_profiles")
    .select("full_name, age, avatar_path")
    .eq("id", context.user.id)
    .maybeSingle();

  const name = String(profile?.full_name || context.user.user_metadata?.full_name || "Siswa CARAKA");
  const age = profile?.age === null || profile?.age === undefined ? null : Number(profile.age);
  const avatarPath = typeof profile?.avatar_path === "string" ? profile.avatar_path : null;
  const { data: avatarData } = avatarPath
    ? await context.supabase.storage.from("student-avatars").createSignedUrl(avatarPath, 60 * 60)
    : { data: null };
  const avatarUrl = avatarData?.signedUrl ?? null;

  return (
    <div className="w-full space-y-6">
      <header>
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">AKUN</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">Pengaturan</h1>
        <p className="mt-2 text-[13px] leading-6 text-[#718991]">Kelola informasi akun dan bantuan penggunaan CARAKA.</p>
      </header>

      <section className="flex flex-col gap-4 rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:flex-row sm:items-center sm:p-6">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#E4F4F8] text-2xl font-bold text-[#2A7387] shadow-sm">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt={`Foto profil ${name}`} className="h-full w-full object-cover" />
          ) : name.trim().charAt(0).toUpperCase() || "S"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold tracking-[0.14em] text-[#82969D]">PROFIL SISWA</p>
          <h2 className="mt-1 truncate text-lg font-bold text-[#0C3846]">{name}</h2>
          <p className="mt-0.5 break-all text-[11px] text-[#718991]">{context.user.email ?? "Email tidak tersedia"}</p>
          <p className="mt-1 text-[11px] text-[#82969D]">{age ? `${age} tahun` : "Usia belum diisi"}</p>
        </div>
        <Link href="/dashboard/pengaturan/biodata" className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#DCEBF0] bg-white px-4 text-[11px] font-bold text-[#2A7387] transition hover:border-[#A9CDD6] hover:bg-[#F7FBFC]">
          <i className="bi bi-pencil-square" aria-hidden="true" /> Edit biodata
        </Link>
      </section>

      <section className="overflow-hidden rounded-[22px] border border-white/90 bg-white/82 shadow-[0_14px_38px_rgba(12,56,70,0.05)] backdrop-blur-xl">
        <div className="border-b border-[#EAF1F3] px-5 py-4 sm:px-6">
          <h2 className="text-[13px] font-bold text-[#0C3846]">Pengaturan akun dan bantuan</h2>
          <p className="mt-1 text-[10px] text-[#82969D]">Pilih bagian yang ingin dikelola.</p>
        </div>
        <div className="divide-y divide-[#EAF1F3]">
          {settingsLinks.map((item) => (
            <Link key={item.href} href={item.href} className="group flex items-center gap-3 px-5 py-4 transition hover:bg-[#F7FBFC] sm:px-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4F4F8]/75 text-[16px] text-[#2A7387] transition group-hover:bg-[#DCEBF0]">
                <i className={`bi ${item.icon}`} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold text-[#0C3846]">{item.title}</span>
                <span className="mt-1 block text-[10px] leading-5 text-[#82969D]">{item.description}</span>
              </span>
              <i className="bi bi-chevron-right shrink-0 text-[11px] text-[#9AAEB4] transition group-hover:translate-x-0.5 group-hover:text-[#2A7387]" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-[20px] border border-[#F1D6D1] bg-[#FFF8F6]/75 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[12px] font-bold text-[#9E4739]">Keluar dari CARAKA</h2>
          <p className="mt-1 text-[10px] leading-5 text-[#A47770]">Akun akan keluar dari perangkat ini dan kembali ke halaman publik.</p>
        </div>
        <StudentSignOutButton />
      </section>
    </div>
  );
}

export default function AccountSettingsPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-[55vh] items-center justify-center text-sm text-[#65828B]"
          role="status"
        >
          Menyiapkan pengaturan akun...
        </div>
      }
    >
      <AccountSettingsContent />
    </Suspense>
  );
}
