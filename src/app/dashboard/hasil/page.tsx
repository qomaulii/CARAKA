import Link from "next/link";
import { getAuthenticatedContext } from "@/lib/auth/server";
import LearningAnalytics from "@/components/student/LearningAnalytics";

export const metadata = { title: "Laporan Hasil Belajar" };
// PERUBAHAN: Data laporan per akun dirender saat request.
export const instant = false;

const activityLabels: Record<string, string> = { knowledge: "Knowledge", creativity: "Creativity", "self-expression": "Self-Expression" };

type ResultSession = {
  id: string;
  activity_type: string;
  accuracy: number | string | null;
  completed_at: string;
  total_items: number | null;
  correct_count: number | null;
};

function getScores(items: ResultSession[]) {
  return items
    .map((item) => item.accuracy === null ? null : Number(item.accuracy))
    .filter((value): value is number => value !== null && Number.isFinite(value));
}

export default async function StudentResultsPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  const { data, error } = await context.supabase
    .from("learning_sessions")
    .select("id, activity_type, accuracy, completed_at, total_items, correct_count")
    .eq("user_id", context.user.id)
    .order("completed_at", { ascending: false })
    .limit(200);

  const rows = (data ?? []) as ResultSession[];
  const groups = ["knowledge", "creativity", "self-expression"].map((key) => {
    const items = rows.filter((item) => item.activity_type === key);
    const scores = getScores(items);
    const average = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
    return { key, items, average };
  });
  const allScores = getScores(rows);
  const overallAverage = allScores.length ? Math.round(allScores.reduce((sum, value) => sum + value, 0) / allScores.length) : null;

  return (
    <div className="space-y-6">
      <section><p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">PERKEMBANGANMU</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0C3846]">Laporan hasil belajar</h1><p className="mt-2 text-sm text-[#718991]">Ringkasan sesi yang berhasil tersimpan di akun CARAKA.</p></section>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Laporan belum dapat dimuat dari Supabase.</p>}
      <section className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-white/90 bg-white/75 p-5 shadow-[0_12px_32px_rgba(12,56,70,0.05)] backdrop-blur-xl"><p className="text-xs font-semibold text-[#718991]">Total sesi tersimpan</p><p className="mt-2 text-3xl font-bold text-[#0C3846]">{rows.length}</p></div><div className="rounded-2xl border border-white/90 bg-white/75 p-5 shadow-[0_12px_32px_rgba(12,56,70,0.05)] backdrop-blur-xl"><p className="text-xs font-semibold text-[#718991]">Rata-rata skor perkembangan</p><p className="mt-2 text-3xl font-bold text-[#0C3846]">{overallAverage === null ? "—" : `${overallAverage}%`}</p></div></section>
      <LearningAnalytics sessions={rows} />
      <section className="rounded-[24px] border border-white/90 bg-white/75 p-5 shadow-[0_14px_36px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-7"><h2 className="text-lg font-bold text-[#0C3846]">Per aktivitas</h2><p className="mt-1 text-xs text-[#82969D]">Rata-rata skor perkembangan hanya dihitung dari sesi yang memiliki nilai akurasi.</p><div className="mt-6 space-y-6">{groups.map((group) => <div key={group.key}><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold text-[#0C3846]">{activityLabels[group.key]}</p><p className="mt-0.5 text-xs text-[#82969D]">{group.items.length} sesi</p></div><p className="text-sm font-bold text-[#2A7387]">{group.average === null ? "Belum ada skor" : `${group.average}%`}</p></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#EAF1F3]"><div className="h-full rounded-full bg-gradient-to-r from-[#2A7387] to-[#57956B] transition-all duration-700" style={{ width: `${group.average ?? 0}%` }} /></div></div>)}</div>{!rows.length && <div className="mt-5 rounded-xl bg-[#F7FBFC] p-5 text-center text-sm text-[#718991]">Laporan akan terisi setelah kamu menyelesaikan aktivitas.</div>}</section>
      <div className="flex flex-wrap gap-3"><Link href="/dashboard/riwayat" className="inline-flex min-h-10 items-center rounded-xl border border-[#DCEBF0] bg-white/80 px-4 text-xs font-bold text-[#0C3846]">Lihat riwayat</Link><Link href="/dashboard/aktivitas" className="inline-flex min-h-10 items-center rounded-xl bg-[#0C3846] px-4 text-xs font-bold text-white">Lanjut belajar</Link></div>
    </div>
  );
}
