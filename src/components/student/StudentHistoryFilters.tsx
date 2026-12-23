"use client";

import { useMemo, useState } from "react";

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

const labels: Record<string, string> = {
  knowledge: "Knowledge",
  creativity: "Creativity",
  "self-expression": "Self-Expression",
};

function dateLabel(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "Waktu tidak tersedia"
    : parsed.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
}

export default function StudentHistoryFilters({ sessions }: { sessions: HistorySession[] }) {
  const [month, setMonth] = useState("all");
  const [activity, setActivity] = useState("all");
  const [scoreOrder, setScoreOrder] = useState("recent");

  const months = useMemo(() => Array.from(new Set(sessions.map((item) => item.completed_at.slice(0, 7)))) .sort((a, b) => b.localeCompare(a)), [sessions]);
  const filtered = useMemo(() => {
    const result = sessions.filter((item) =>
      (month === "all" || item.completed_at.slice(0, 7) === month) &&
      (activity === "all" || item.activity_type === activity),
    );
    return result.sort((a, b) => {
      if (scoreOrder === "highest" || scoreOrder === "lowest") {
        const aScore = a.accuracy === null ? null : Number(a.accuracy);
        const bScore = b.accuracy === null ? null : Number(b.accuracy);
        if (aScore === null && bScore !== null) return 1;
        if (bScore === null && aScore !== null) return -1;
        if (aScore !== null && bScore !== null && aScore !== bScore) {
          return scoreOrder === "highest" ? bScore - aScore : aScore - bScore;
        }
      }
      return new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime();
    });
  }, [sessions, month, activity, scoreOrder]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-white/90 bg-white/75 p-4 shadow-[0_12px_32px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-5">
        <div className="mb-3"><h2 className="text-sm font-bold text-[#0C3846]">Temukan sesi belajarmu</h2><p className="mt-1 text-xs leading-5 text-[#718991]">Atur riwayat berdasarkan bulan, aktivitas, atau urutan skor untuk melihat perkembangan yang ingin kamu periksa.</p></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-[#496C77]">Bulan
            <select value={month} onChange={(event) => setMonth(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-3 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]"><option value="all">Semua bulan</option>{months.map((value) => <option key={value} value={value}>{new Date(`${value}-01T00:00:00`).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</option>)}</select>
          </label>
          <label className="text-xs font-semibold text-[#496C77]">Aktivitas
            <select value={activity} onChange={(event) => setActivity(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-3 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]"><option value="all">Semua aktivitas</option><option value="knowledge">Knowledge</option><option value="creativity">Creativity</option><option value="self-expression">Self-Expression</option></select>
          </label>
          <label className="text-xs font-semibold text-[#496C77]">Urutan skor
            <select value={scoreOrder} onChange={(event) => setScoreOrder(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-3 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]"><option value="recent">Terbaru</option><option value="highest">Skor tertinggi</option><option value="lowest">Skor terendah</option></select>
          </label>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3 px-1"><p className="text-sm font-bold text-[#0C3846]">Daftar sesi belajar</p><span className="rounded-full bg-[#EAF5F5] px-3 py-1 text-xs font-semibold text-[#2A7387]">{filtered.length} sesi</span></div>
      {filtered.length ? filtered.map((item) => <article key={item.id} className="rounded-2xl border border-white/90 bg-white/75 p-5 shadow-[0_10px_30px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[0.14em] text-[#2A7387]">{labels[item.activity_type] ?? item.activity_type}</p><h3 className="mt-1 text-base font-bold text-[#0C3846]">{item.category || "Sesi pembelajaran"}</h3><p className="mt-1 text-xs text-[#82969D]">{dateLabel(item.completed_at)}</p></div><div className="rounded-xl bg-[#E4F4F8]/80 px-4 py-2 text-right"><p className="text-[10px] text-[#718991]">{item.activity_type === "knowledge" ? "Akurasi" : "Skor"}</p><p className="text-lg font-bold text-[#0C3846]">{item.accuracy === null ? "Belum dinilai" : `${Math.round(Number(item.accuracy))}%`}</p></div></div><div className="mt-4 flex flex-wrap gap-2 text-[11px] text-[#657F88]">{item.total_items !== null && <span className="rounded-full bg-[#F2F7F8] px-3 py-1.5">{item.correct_count ?? 0}/{item.total_items} respons benar</span>}{item.duration_seconds !== null && <span className="rounded-full bg-[#F2F7F8] px-3 py-1.5">{Math.floor(item.duration_seconds / 60)} menit</span>}{item.difficulty_after && <span className="rounded-full bg-[#F2F7F8] px-3 py-1.5">Tingkat: {item.difficulty_after}</span>}</div></article>) : <section className="rounded-2xl border border-dashed border-[#CFE0E5] bg-white/70 p-8 text-center"><p className="font-semibold text-[#0C3846]">Tidak ada sesi yang sesuai</p><p className="mt-1 text-sm leading-6 text-[#718991]">Coba ubah pilihan bulan, aktivitas, atau urutan skor untuk menampilkan catatan belajar lainnya.</p></section>}
    </div>
  );
}
