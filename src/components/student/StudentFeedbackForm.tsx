"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const feedbackTypes = [
  { value: "saran", label: "Saran pengembangan" },
  { value: "kendala", label: "Kendala atau masalah" },
  { value: "pengalaman", label: "Pengalaman penggunaan" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export default function StudentFeedbackForm({ userId }: { userId: string }) {
  const [category, setCategory] = useState<(typeof feedbackTypes)[number]["value"]>("saran");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSent(false);
    const cleanMessage = message.trim();
    if (cleanMessage.length < 10) {
      setError("Masukan minimal terdiri dari 10 karakter agar dapat dipahami Admin.");
      return;
    }
    setSending(true);
    try {
      // PERUBAHAN: masukan siswa tersimpan pada tabel yang hanya dapat ditinjau Admin.
      const { error: insertError } = await createClient().from("student_feedback").insert({
        user_id: userId,
        category,
        message: cleanMessage,
      });
      if (insertError) {
        setError("Masukan belum dapat dikirim. Pastikan migration 006 sudah diterapkan di Supabase.");
        return;
      }
      setMessage("");
      setSent(true);
    } catch {
      setError("Koneksi terputus. Periksa jaringan, lalu coba kembali.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="feedback-category" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Jenis masukan</label>
        <select id="feedback-category" value={category} onChange={(event) => setCategory(event.target.value as typeof category)} className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]">
          {feedbackTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="feedback-message" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Pesan untuk tim CARAKA</label>
        <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} rows={6} maxLength={1500} required placeholder="Ceritakan saran, kendala, atau pengalamanmu saat menggunakan CARAKA..." className="w-full resize-y rounded-xl border border-[#DCEBF0] bg-white px-4 py-3 text-[13px] leading-6 outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" />
        <p className="mt-1 text-right text-[10px] text-[#82969D]">{message.length}/1500 karakter</p>
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{error}</p>}
      {sent && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-4 text-[#27634B]">
          <i className="bi bi-check-circle-fill mt-0.5" aria-hidden="true" />
          <div><p className="text-[12px] font-bold">Masukan berhasil terkirim.</p><p className="mt-1 text-[11px] leading-5">Terima kasih. Pesanmu sudah masuk ke panel Admin sebagai bahan evaluasi CARAKA.</p></div>
        </div>
      )}
      <button type="submit" disabled={sending} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-5 text-[12px] font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-60">
        <i className="bi bi-send" aria-hidden="true" /> {sending ? "Mengirim masukan..." : "Kirim masukan"}
      </button>
    </form>
  );
}
