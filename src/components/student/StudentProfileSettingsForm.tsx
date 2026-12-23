"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export interface StudentSettingsProfile {
  full_name: string;
  age: number | null;
  avatar_path: string | null;
}

export default function StudentProfileSettingsForm({
  userId,
  initialProfile,
  initialEmail,
  initialAvatarUrl,
}: {
  userId: string;
  initialProfile: StudentSettingsProfile;
  initialEmail: string;
  initialAvatarUrl: string | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [email, setEmail] = useState(initialEmail);
  const [age, setAge] = useState(initialProfile.age === null ? "" : String(initialProfile.age));
  const [avatarPath, setAvatarPath] = useState(initialProfile.avatar_path);
  const [previewUrl, setPreviewUrl] = useState(initialAvatarUrl ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);
  // PERUBAHAN: Alur hapus akun memerlukan verifikasi password dan konfirmasi eksplisit.
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setErrorMessage("");
    setSuccessMessage("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Foto profil harus berupa JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }
    if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const parsedAge = age.trim() === "" ? null : Number(age);

    if (!normalizedName) {
      setErrorMessage("Nama siswa wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }
    if (parsedAge !== null && (!Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 18)) {
      setErrorMessage("Usia bersifat opsional dan harus berada pada rentang 5 sampai 18 tahun.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    let nextAvatarPath = avatarPath;
    let nextPreviewUrl = previewUrl;

    try {
      // PERUBAHAN: foto disimpan di bucket privat dan hanya path objek yang dicatat pada profil.
      if (avatarFile) {
        const extension = avatarFile.type === "image/png" ? "png" : avatarFile.type === "image/webp" ? "webp" : "jpg";
        const objectPath = `${userId}/profile-${Date.now()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("student-avatars").upload(objectPath, avatarFile, {
          cacheControl: "3600",
          contentType: avatarFile.type,
          upsert: true,
        });
        if (uploadError) {
          setErrorMessage("Foto belum dapat diunggah. Pastikan migration 006 sudah dijalankan dan bucket privat student-avatars tersedia.");
          return;
        }
        const { data: signedImage, error: signedImageError } = await supabase.storage.from("student-avatars").createSignedUrl(objectPath, 60 * 60);
        if (signedImageError || !signedImage?.signedUrl) {
          setErrorMessage("Foto berhasil diunggah, tetapi pratinjau belum dapat dibuat. Simpan kembali setelah memuat ulang halaman.");
          return;
        }
        nextAvatarPath = objectPath;
        nextPreviewUrl = signedImage.signedUrl;
      }

      const { error: profileError } = await supabase.from("student_profiles").upsert({
        id: userId,
        full_name: normalizedName,
        age: parsedAge,
        avatar_path: nextAvatarPath,
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });

      if (profileError) {
        setErrorMessage("Biodata belum dapat disimpan. Pastikan migration 006 telah diterapkan di Supabase.");
        return;
      }

      const emailChanged = normalizedEmail !== initialEmail.trim().toLowerCase();
      const authAttributes: { email?: string; data: { full_name: string } } = {
        data: { full_name: normalizedName },
      };
      if (emailChanged) authAttributes.email = normalizedEmail;

      const { error: authError } = await supabase.auth.updateUser(authAttributes);
      setAvatarPath(nextAvatarPath);
      setPreviewUrl(nextPreviewUrl);
      setAvatarFile(null);
      setSuccessMessage(
        authError
          ? "Nama, usia, dan foto profil tersimpan. Perubahan email belum berhasil diproses."
          : emailChanged
            ? "Biodata tersimpan. Periksa email baru untuk menyelesaikan verifikasi perubahan alamat email."
            : "Biodata berhasil diperbarui.",
      );
      router.refresh();
    } catch {
      setErrorMessage("Koneksi ke CARAKA terputus. Periksa jaringan, lalu coba kembali.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setErrorMessage("");
    if (deleteConfirmation.trim().toUpperCase() !== "HAPUS AKUN") {
      setErrorMessage("Ketik HAPUS AKUN untuk mengonfirmasi penghapusan.");
      return;
    }
    if (!deletePassword) {
      setErrorMessage("Masukkan password akun untuk memverifikasi permintaan ini.");
      return;
    }

    setDeleting(true);
    try {
      const supabase = createClient();
      const { error: verificationError } = await supabase.auth.signInWithPassword({
        email: initialEmail,
        password: deletePassword,
      });
      if (verificationError) {
        setErrorMessage("Password belum sesuai. Akun belum dihapus.");
        return;
      }

      const response = await fetch("/api/account/delete", { method: "POST" });
      const result = await response.json() as { error?: string; success?: boolean };
      if (!response.ok || !result.success) {
        setErrorMessage(result.error || "Akun belum berhasil dihapus. Silakan coba kembali.");
        return;
      }

      // PERUBAHAN: Hapus data adaptasi dan riwayat lokal milik akun yang dihapus.
      const accountPrefix = `cakara:user:${userId}:`;
      for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
        const key = window.localStorage.key(index);
        if (key?.startsWith(accountPrefix)) window.localStorage.removeItem(key);
      }
      await supabase.auth.signOut();
      window.location.assign("/masuk?accountDeleted=1");
    } catch {
      setErrorMessage("Koneksi terputus. Akun belum dapat dihapus, sehingga data tetap aman.");
    } finally {
      setDeleting(false);
    }
  }

  const initial = fullName.trim().charAt(0).toUpperCase() || "S";

  return (
    <div className="space-y-7">
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-[#F7FBFC] p-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#E4F4F8] text-2xl font-bold text-[#2A7387] shadow-sm">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Pratinjau foto profil" className="h-full w-full object-cover" />
          ) : initial}
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-sm font-bold text-[#0C3846]">Foto profil</p>
          <p className="mt-1 text-xs leading-5 text-[#718991]">Gunakan foto JPG, PNG, atau WebP. Ukuran maksimal 2 MB.</p>
          <label className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#DCEBF0] bg-white px-3 text-xs font-semibold text-[#2A7387] transition hover:border-[#A9CDD6]">
            <i className="bi bi-camera" aria-hidden="true" /> Pilih foto
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarChange} className="sr-only" />
          </label>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="student-settings-name" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Nama siswa <span className="text-red-600">*</span></label>
          <input id="student-settings-name" value={fullName} onChange={(event) => setFullName(event.target.value)} required maxLength={80} autoComplete="name" className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="Masukkan nama lengkap" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="student-settings-email" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Email akun <span className="text-red-600">*</span></label>
          <input id="student-settings-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="nama@email.com" />
          <p className="mt-2 text-[10px] leading-5 text-[#82969D]">Perubahan email memerlukan verifikasi melalui email baru. Email lama tetap aktif sampai verifikasi selesai.</p>
        </div>
        <div>
          <label htmlFor="student-settings-age" className="mb-2 block text-[12px] font-semibold text-[#0C3846]">Usia (opsional)</label>
          <input id="student-settings-age" type="number" inputMode="numeric" min={5} max={18} value={age} onChange={(event) => setAge(event.target.value)} className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-4 text-[13px] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]" placeholder="Masukkan usia" />
        </div>
      </div>

      {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-3 text-xs leading-5 font-semibold text-[#27634B]">{successMessage}</p>}
      <button type="submit" disabled={saving} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-5 text-[12px] font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-60">
        <i className="bi bi-check2-circle" aria-hidden="true" /> {saving ? "Menyimpan perubahan..." : "Simpan perubahan"}
      </button>
    </form>

    <section className="rounded-2xl border border-red-200/80 bg-gradient-to-br from-white/90 to-red-50/70 p-5 shadow-[0_12px_30px_rgba(130,45,45,0.045)] backdrop-blur-xl sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700"><i className="bi bi-trash3 text-lg" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-red-900">Hapus akun CARAKA</h2>
          <p className="mt-1 text-xs leading-6 text-red-800/80">Jika akun dihapus, profil, riwayat belajar, laporan hasil, dan foto profil yang tersimpan pada akun ini akan dihapus dari sistem. Tindakan ini bersifat permanen dan tidak dapat dibatalkan.</p>
          <button type="button" onClick={() => { setDeleteDialogOpen(true); setErrorMessage(""); }} className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl border border-red-300 bg-white px-4 text-xs font-bold text-red-700 transition hover:bg-red-50">Hapus akun</button>
        </div>
      </div>
    </section>

    {deleteDialogOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#082B35]/55 p-4 backdrop-blur-sm" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="delete-account-title" className="w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl sm:p-6">
        <div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700"><i className="bi bi-exclamation-triangle text-xl" aria-hidden="true" /></span><div><h2 id="delete-account-title" className="text-lg font-bold text-[#0C3846]">Konfirmasi penghapusan akun</h2><p className="mt-1 text-xs leading-5 text-[#718991]">Pastikan orang tua atau wali mengetahui keputusan ini sebelum melanjutkan.</p></div></div>
        <div className="mt-5 space-y-3">
          <label className="block text-xs font-semibold text-[#496C77]">Password akun<input type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-3 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]" placeholder="Masukkan password saat ini" /></label>
          <label className="block text-xs font-semibold text-[#496C77]">Ketik <span className="font-extrabold text-red-700">HAPUS AKUN</span> untuk melanjutkan<input value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-white px-3 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]" placeholder="HAPUS AKUN" /></label>
        </div>
        {errorMessage && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage}</p>}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" disabled={deleting} onClick={() => { setDeleteDialogOpen(false); setDeletePassword(""); setDeleteConfirmation(""); }} className="min-h-10 rounded-xl border border-[#DCEBF0] px-4 text-xs font-bold text-[#496C77] disabled:opacity-50">Batal</button><button type="button" disabled={deleting || deleteConfirmation.trim().toUpperCase() !== "HAPUS AKUN" || !deletePassword} onClick={handleDeleteAccount} className="min-h-10 rounded-xl bg-red-700 px-4 text-xs font-bold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">{deleting ? "Menghapus akun..." : "Ya, hapus akun saya"}</button></div>
      </section>
    </div>}
    </div>
  );
}
