import { getAuthenticatedContext } from "@/lib/auth/server";
import StudentHistoryFilters from "@/components/student/StudentHistoryFilters";

export const metadata = { title: "Riwayat Belajar" };

type HistorySession = {
  id: string;
  activity_type: string;
  completed_at: string;
  duration_seconds: number | null;
  category: string | null;
  total_items: number | null;
  correct_count: number | null;
  accuracy: number | string | null;
  difficulty_after: string | null;
};

export default async function StudentHistoryPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  const { data, error } = await context.supabase
    .from("learning_sessions")
    .select("id, activity_type, completed_at, duration_seconds, category, total_items, correct_count, accuracy, difficulty_after")
    .eq("user_id", context.user.id)
    .order("completed_at", { ascending: false })
    .limit(200);

  const sessions = (data ?? []) as HistorySession[];

  return (
    <div className="space-y-6">
      <section><p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">CATATAN PERJALANAN</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0C3846]">Riwayat belajar</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#718991]">Semua sesi yang berhasil tersimpan dapat kamu periksa kembali. Gunakan penyaring untuk menemukan kegiatan pada bulan tertentu atau membandingkan hasil berdasarkan skor.</p></section>
      {error ? <div role="alert" className="rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-700">Riwayat belum dapat dimuat. Periksa koneksi dan kebijakan akses Supabase.</div> : <StudentHistoryFilters sessions={sessions} />}
    </div>
  );
}
