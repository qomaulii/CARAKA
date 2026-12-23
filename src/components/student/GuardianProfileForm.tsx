"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export interface GuardianProfile {
  full_name: string | null;
  email: string | null;
  phone: string | null;
  notification_opt_in: boolean;
}

export default function GuardianProfileForm({
  userId,
  initialProfile,
  migrationReady,
}: {
  userId: string;
  initialProfile: GuardianProfile | null;
  migrationReady: boolean;
}) {
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? "");
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [notificationOptIn, setNotificationOptIn] = useState(initialProfile?.notification_opt_in ?? false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    if (!normalizedName) return setErrorMessage("Nama orang tua atau wali wajib diisi.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return setErrorMessage("Masukkan email wali yang valid.");
    if (normalizedPhone && !/^[+0-9()\-\s]{8,20}$/.test(normalizedPhone)) return setErrorMessage("Nomor HP belum valid. Periksa kembali angkanya.");

    setSaving(true);
    try {
      const { error } = await createClient().from("guardian_profiles").upsert({
        user_id: userId,
        full_name: normalizedName,
        email: normalizedEmail,
        phone: normalizedPhone || null,
        notification_opt_in: notificationOptIn,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (error) {
        setErrorMessage("Data wali belum dapat disimpan. Pastikan migration 006 sudah dijalankan di Supabase.");
        return;
      }
      setSuccessMessage("Data wali dan preferensi pemberitahuan berhasil disimpan.");
    } catch {
      setErrorMessage("Koneksi ke Supabase terputus. Periksa jaringan, lalu coba kembali.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!migrationReady && <div className="rounded-xl border border-[#F0DCA9] bg-[#FFF9EA] p-3 text-xs leading-5 text-[#76551B]">Tabel data wali belum dapat dibaca. Jalankan migration 004 dan 006 melalui Supabase SQL Editor.</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="guardian-name" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Nama orang tua / wali <span className="text-red-600">*</span></label>
          <input id="guardian-name" value={fullName} onChange={(event) => setFullName(event.target.value)} required maxLength={100} autoComplete="name" className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="Masukkan nama wali" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="guardian-email" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Email orang tua / wali <span className="text-red-600">*</span></label>
          <input id="guardian-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="nama@email.com" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="guardian-phone" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Nomor HP / WhatsApp (opsional)</label>
          <input id="guardian-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="08xxxxxxxxxx" />
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={notificationOptIn} onChange={(event) => setNotificationOptIn(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#2A7387]" />
          <span>
            <span className="block text-[12px] font-semibold text-[#0C3846]">Wali menyetujui menerima pemberitahuan dari CARAKA</span>
            <span className="mt-1 block text-[10px] leading-5 text-[#718991]">Pilihan persetujuan ini akan disimpan pada data wali. Pengiriman notifikasi otomatis belum diaktifkan.</span>
          </span>
        </label>
      </div>

      {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-3 text-xs leading-5 font-semibold text-[#27634B]">{successMessage}</p>}
      <button type="submit" disabled={saving || !migrationReady} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#0C3846] px-5 text-[12px] font-bold text-white transition duration-300 hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan data wali"}</button>
    </form>
  );
}
