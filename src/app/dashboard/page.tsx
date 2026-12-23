import Link from "next/link";
import Image from "next/image";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata = { title: "Dashboard Siswa" };
// PERUBAHAN: Data akun dan aktivitas dibaca saat request, bukan saat prerender.
export const instant = false;

const activityMeta = {
  knowledge: { label: "Knowledge", icon: "bi-lightbulb", image: "/images/knowledge.png", color: "#E4F4F8" },
  creativity: { label: "Creativity", icon: "bi-palette", image: "/images/creativity.png", color: "#FFF3D9" },
  "self-expression": { label: "Self-Expression", icon: "bi-chat-square-text", image: "/images/slef-expression.png", color: "#E8F2E9" },
} as const;

type ActivityKey = keyof typeof activityMeta;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default async function StudentDashboardPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;

  const [{ data: profile }, { data: sessions, count }] = await Promise.all([
    context.supabase.from("student_profiles").select("full_name").eq("id", context.user.id).maybeSingle(),
    context.supabase
      .from("learning_sessions")
      .select("id, activity_type, completed_at, accuracy, duration_seconds", { count: "exact" })
      .eq("user_id", context.user.id)
      .order("completed_at", { ascending: false })
      .limit(5),
  ]);

  type DashboardSession = {
    id: string;
    activity_type: string;
    completed_at: string;
    accuracy: number | string | null;
    duration_seconds: number | null;
  };

  const name = String(profile?.full_name || context.user.user_metadata?.full_name || "Teman CARAKA");
  const recent = (sessions ?? []) as DashboardSession[];
  const accuracyValues = recent
    .map((item) => item.accuracy === null ? null : Number(item.accuracy))
    .filter((value): value is number => value !== null && Number.isFinite(value));
  const averageAccuracy = accuracyValues.length
    ? Math.round(accuracyValues.reduce((sum, value) => sum + value, 0) / accuracyValues.length)
    : null;

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_12px_34px_rgba(12,56,70,0.065)] backdrop-blur-xl sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[28px] border-[#E4F4F8]/70" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-[22%] h-28 w-28 rounded-full bg-[#FFF3D9]/80 blur-2xl" />
        <div className="relative z-10 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#2A7387]">DASHBOARD CARAKA</p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.025em] text-[#0C3846] sm:text-3xl">
            Hai, {name.split(" ")[0]}!
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#617B84]">
            Senang melihatmu kembali. Pilih aktivitas yang ingin kamu jelajahi hari ini.
          </p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="glass-card rounded-xl border border-white/90 bg-white/78 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#718991]">Sesi tersimpan</span><i className="bi bi-journal-check text-lg text-[#2A7387]" /></div>
          <p className="mt-2 text-2xl font-bold text-[#0C3846] tabular-nums">{count ?? 0}</p>
          <p className="mt-1 text-xs text-[#82969D]">Total aktivitas selesai</p>
        </div>
        <div className="glass-card rounded-xl border border-white/90 bg-white/78 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#718991]">Rata-rata akurasi</span><i className="bi bi-bullseye text-lg text-[#EF6847]" /></div>
          <p className="mt-2 text-2xl font-bold text-[#0C3846] tabular-nums">{averageAccuracy === null ? "—" : `${averageAccuracy}%`}</p>
          <p className="mt-1 text-xs text-[#82969D]">Dari sesi terbaru yang memiliki skor</p>
        </div>
        <div className="glass-card rounded-xl border border-white/90 bg-white/78 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#718991]">Ruang aktivitas</span><i className="bi bi-compass text-lg text-[#57956B]" /></div>
          <p className="mt-2 text-2xl font-bold text-[#0C3846]">3 aktivitas</p>
          <p className="mt-1 text-xs text-[#82969D]">Knowledge, Creativity, dan Self-Expression</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">MULAI DARI SINI</p><h2 className="mt-1 text-xl font-bold text-[#0C3846]">Pilih ruang belajarmu</h2></div>
          <Link href="/dashboard/aktivitas" className="text-xs font-bold text-[#2A7387] hover:underline">Lihat semua aktivitas →</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {(Object.entries(activityMeta) as [ActivityKey, (typeof activityMeta)[ActivityKey]][]).map(([key, item], index) => (
            <Link key={key} href={`/aktivitas/${key}`} className="glass-card group flex min-h-[160px] items-center justify-between gap-3 overflow-hidden rounded-xl border border-white/90 bg-white/78 p-4 backdrop-blur-xl">
              <div className="min-w-0"><p className="text-[10px] font-bold tracking-[0.15em] text-[#879AA1]">0{index + 1} · {item.label.toUpperCase()}</p><h3 className="mt-2 text-lg font-bold text-[#0C3846]">{index === 0 ? "Pahami hal baru." : index === 1 ? "Temukan ide baru." : "Suaramu berarti."}</h3><span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#2A7387]">Mulai <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" /></span></div>
              <Image src={item.image} alt="" width={112} height={96} className="h-auto w-[92px] shrink-0 object-contain sm:w-[108px]" />
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-[18px] border border-white/90 bg-white/76 p-4 shadow-[0_10px_28px_rgba(12,56,70,0.045)] backdrop-blur-xl sm:p-5">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">PERJALANAN TERBARU</p><h2 className="mt-1 text-lg font-bold text-[#0C3846]">Aktivitas terakhir</h2></div><Link href="/dashboard/riwayat" className="text-xs font-bold text-[#2A7387] hover:underline">Lihat riwayat →</Link></div>
        {recent.length ? <div className="mt-4 divide-y divide-[#DCEBF0]">{recent.slice(0, 4).map((item) => { const type = String(item.activity_type) as ActivityKey; const meta = activityMeta[type] ?? activityMeta.knowledge; return <div key={item.id} className="flex items-center justify-between gap-3 py-3"><div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: meta.color }}><i className={`bi ${meta.icon} text-[#2A7387]`} /></span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#0C3846]">{meta.label}</p><p className="text-[11px] text-[#82969D]">{formatDate(item.completed_at)}</p></div></div><span className="shrink-0 text-sm font-bold text-[#2A7387]">{item.accuracy === null ? "Selesai" : `${Math.round(Number(item.accuracy))}%`}</span></div>; })}</div> : <div className="mt-4 rounded-xl border border-dashed border-[#DCEBF0] bg-[#F7FBFC]/80 p-6 text-center"><p className="text-sm font-semibold text-[#0C3846]">Belum ada aktivitas tersimpan</p><p className="mt-1 text-xs text-[#718991]">Aktivitas yang selesai akan muncul di bagian ini.</p></div>}
      </section>
    </div>
  );
}
