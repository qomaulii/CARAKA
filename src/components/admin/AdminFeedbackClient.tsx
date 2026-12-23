"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface AdminFeedbackItem {
  id: string;
  user_id: string;
  student_name: string;
  student_email: string;
  category: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  created_at: string;
}

const statusMeta = {
  new: { label: "Baru", className: "border-[#F2D9AD] bg-[#FFF8E8] text-[#94651B]" },
  reviewed: { label: "Ditinjau", className: "border-[#C8DFE6] bg-[#EDF7F9] text-[#2A7387]" },
  resolved: { label: "Selesai", className: "border-[#B9DFD0] bg-[#F0FAF5] text-[#27634B]" },
} as const;

const categoryLabels: Record<string, string> = {
  saran: "Saran pengembangan",
  kendala: "Kendala atau masalah",
  pengalaman: "Pengalaman penggunaan",
  lainnya: "Lainnya",
};

export default function AdminFeedbackClient({
  initialItems,
  loadError,
}: {
  initialItems: AdminFeedbackItem[];
  loadError: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState("all");
  const [savingId, setSavingId] = useState("");
  const [errorMessage, setErrorMessage] = useState(loadError);
  const visibleItems = filter === "all" ? items : items.filter((item) => item.status === filter);

  async function updateStatus(itemId: string, status: AdminFeedbackItem["status"]) {
    setSavingId(itemId);
    setErrorMessage("");
    const { error } = await createClient().from("student_feedback").update({
      status,
      updated_at: new Date().toISOString(),
    }).eq("id", itemId);
    setSavingId("");
    if (error) {
      setErrorMessage("Status masukan belum berhasil diperbarui. Periksa kembali izin Admin dan migration 006.");
      return;
    }
    setItems((current) => current.map((item) => item.id === itemId ? { ...item, status } : item));
  }

  const counts = {
    new: items.filter((item) => item.status === "new").length,
    reviewed: items.filter((item) => item.status === "reviewed").length,
    resolved: items.filter((item) => item.status === "resolved").length,
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">EVALUASI PRODUK</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">Masukan siswa</h1>
        <p className="mt-2 text-[13px] leading-6 text-[#718991]">Tinjau saran, kendala, dan pengalaman penggunaan yang dikirim melalui Pengaturan siswa.</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Masukan baru", value: counts.new, icon: "bi-inbox" },
          { label: "Sedang ditinjau", value: counts.reviewed, icon: "bi-eye" },
          { label: "Selesai ditangani", value: counts.resolved, icon: "bi-check2-circle" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[#DCEBF0] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-[#718991]">{item.label}</span><i className={`bi ${item.icon} text-base text-[#2A7387]`} aria-hidden="true" /></div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[#0C3846]">{item.value}</p>
          </div>
        ))}
      </section>

      {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage}</p>}

      <section className="overflow-hidden rounded-[20px] border border-[#DCEBF0] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAF1F3] px-4 py-4 sm:px-5">
          <div><h2 className="text-[13px] font-bold text-[#0C3846]">Kotak masukan</h2><p className="mt-1 text-[10px] text-[#82969D]">Menampilkan maksimal 200 masukan terbaru.</p></div>
          <label className="flex items-center gap-2 text-[10px] font-semibold text-[#718991]">Status
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-9 rounded-lg border border-[#DCEBF0] bg-[#F7FBFC] px-3 text-[11px] text-[#0C3846] outline-none focus:border-[#2A7387]">
              <option value="all">Semua</option><option value="new">Baru</option><option value="reviewed">Ditinjau</option><option value="resolved">Selesai</option>
            </select>
          </label>
        </div>

        {visibleItems.length ? (
          <div className="divide-y divide-[#EAF1F3]">
            {visibleItems.map((item) => (
              <article key={item.id} className="space-y-3 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[12px] font-bold text-[#0C3846]">{item.student_name}</h3>
                      <span className="rounded-full border border-[#DCEBF0] bg-[#F7FBFC] px-2.5 py-1 text-[9px] font-semibold text-[#65828B]">{categoryLabels[item.category] ?? "Lainnya"}</span>
                      <span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold ${statusMeta[item.status].className}`}>{statusMeta[item.status].label}</span>
                    </div>
                    {item.student_email && <p className="mt-1 break-all text-[10px] text-[#82969D]">{item.student_email}</p>}
                    <p className="mt-1 text-[9px] text-[#9AADB3]">{new Date(item.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  <label className="flex shrink-0 items-center gap-2 text-[10px] font-semibold text-[#718991]">Ubah status
                    <select value={item.status} disabled={savingId === item.id} onChange={(event) => updateStatus(item.id, event.target.value as AdminFeedbackItem["status"])} className="min-h-9 rounded-lg border border-[#DCEBF0] bg-white px-2.5 text-[10px] text-[#0C3846] outline-none focus:border-[#2A7387] disabled:opacity-60">
                      <option value="new">Baru</option><option value="reviewed">Ditinjau</option><option value="resolved">Selesai</option>
                    </select>
                  </label>
                </div>
                <p className="whitespace-pre-wrap rounded-xl bg-[#F7FBFC] p-4 text-[11px] leading-6 text-[#526F78]">{item.message}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center"><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#E4F4F8] text-[#2A7387]"><i className="bi bi-inbox text-lg" aria-hidden="true" /></span><p className="mt-3 text-[12px] font-bold text-[#0C3846]">Belum ada masukan</p><p className="mt-1 text-[10px] text-[#82969D]">Masukan dari siswa akan muncul di bagian ini.</p></div>
        )}
      </section>
    </div>
  );
}
