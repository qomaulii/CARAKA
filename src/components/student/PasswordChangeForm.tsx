"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PasswordChangeForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!currentPassword) return setErrorMessage("Password saat ini wajib diisi.");
    if (newPassword.length < 8) return setErrorMessage("Password baru minimal 8 karakter.");
    if (newPassword !== confirmPassword) return setErrorMessage("Konfirmasi password baru tidak sama.");
    if (newPassword === currentPassword) return setErrorMessage("Gunakan password baru yang berbeda.");

    setSaving(true);
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (verifyError) {
      setSaving(false);
      setErrorMessage("Password saat ini tidak sesuai. Periksa kembali sebelum melanjutkan.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);
    if (error) {
      setErrorMessage("Password belum dapat diperbarui. Silakan coba kembali.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccessMessage("Password berhasil diperbarui.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-xl bg-[#F7FBFC] p-4"><p className="text-[10px] font-bold tracking-[0.14em] text-[#82969D]">EMAIL AKUN</p><p className="mt-1 break-all text-sm font-semibold text-[#0C3846]">{email}</p><p className="mt-1 text-[11px] text-[#82969D]">Email ini digunakan untuk masuk ke CARAKA.</p></div>
      {[
        { id: "current-password", label: "Password saat ini", value: currentPassword, set: setCurrentPassword, autocomplete: "current-password", placeholder: "Masukkan password saat ini" },
        { id: "new-password", label: "Password baru", value: newPassword, set: setNewPassword, autocomplete: "new-password", placeholder: "Minimal 8 karakter" },
        { id: "confirm-new-password", label: "Konfirmasi password baru", value: confirmPassword, set: setConfirmPassword, autocomplete: "new-password", placeholder: "Ulangi password baru" },
      ].map((field) => <div key={field.id}><label htmlFor={field.id} className="mb-2 block text-sm font-semibold text-[#0C3846]">{field.label} <span className="text-red-600">*</span></label><input id={field.id} type="password" autoComplete={field.autocomplete} value={field.value} onChange={(event) => field.set(event.target.value)} placeholder={field.placeholder} className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white/90 px-4 text-sm outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" /></div>)}
      {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-3 text-xs font-semibold text-[#27634B]">{successMessage}</p>}
      <button type="submit" disabled={saving} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#0C3846] px-5 text-sm font-bold text-white transition duration-300 hover:bg-[#2A7387] disabled:opacity-50">{saving ? "Memperbarui..." : "Perbarui password"}</button>
    </form>
  );
}
