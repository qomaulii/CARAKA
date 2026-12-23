"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { isValidEmailFormat } from "@/lib/auth/validation";


function getFriendlySignUpError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("already registered") || normalized.includes("already been registered") || normalized.includes("user already exists")) {
    return "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.";
  }

  if (normalized.includes("redirect") || normalized.includes("callback") || normalized.includes("not in allow list")) {
    return "Alamat callback belum diizinkan di pengaturan Supabase. Periksa Authentication → URL Configuration.";
  }

  if (normalized.includes("rate limit") || normalized.includes("too many requests") || normalized.includes("security purposes")) {
    return "Terlalu banyak percobaan pendaftaran. Tunggu beberapa saat sebelum mencoba kembali.";
  }

  if (normalized.includes("password") || normalized.includes("weak_password")) {
    return "Password ditolak oleh kebijakan Supabase. Gunakan password yang memenuhi ketentuan proyek.";
  }

  if (normalized.includes("invalid") && normalized.includes("email")) {
    return "Alamat email ditolak oleh Supabase. Periksa kembali format dan alamat email yang digunakan.";
  }

  if (normalized.includes("signup") && normalized.includes("disabled")) {
    return "Pendaftaran akun sedang dinonaktifkan pada pengaturan Supabase.";
  }

  if (normalized.includes("database") || normalized.includes("saving new user") || normalized.includes("trigger") || normalized.includes("permission denied") || normalized.includes("does not exist")) {
    return "Supabase gagal menyimpan data akun. Periksa migration, trigger pembuatan profil, dan tabel role siswa.";
  }

  return "Pendaftaran ditolak oleh Supabase. Periksa detail teknis pada pesan di bawah ini.";
}

interface RegisterFieldErrors {
  studentName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterForm({ nextPath }: { nextPath: string }) {
  const [studentName, setStudentName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const configured = isSupabaseConfigured();
  const requestedNext = safeRedirectPath(nextPath, "/dashboard");
  const safeStudentNext = requestedNext === "/admin" || requestedNext.startsWith("/admin/") ? "/dashboard" : requestedNext;

  function validate(): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {};
    const trimmedName = studentName.trim();
    const trimmedEmail = guardianEmail.trim();

    if (!trimmedName) {
      errors.studentName = "Nama siswa wajib diisi.";
    }

    if (!trimmedEmail) {
      errors.email = "Email wajib diisi.";
    } else if (!isValidEmailFormat(trimmedEmail)) {
      errors.email = "Format email tidak valid. Contoh: nama@email.com.";
    }

    if (!password) {
      errors.password = "Password wajib diisi.";
    } else if (password.length < 8) {
      errors.password = "Password harus terdiri atas minimal 8 karakter.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Konfirmasi password wajib diisi.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Konfirmasi password tidak sama dengan password.";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setRegisteredEmail("");

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!configured) {
      setErrorMessage(
        "Autentikasi belum dikonfigurasi. Administrator perlu mengisi variabel Supabase terlebih dahulu.",
      );
      return;
    }

    setIsSubmitting(true);
    const origin = window.location.origin;
    const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(safeStudentNext)}`;

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: guardianEmail.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: callbackUrl,
          data: {
            full_name: studentName.trim(),
          },
        },
      });

      if (error) {
        console.error("[CARAKA] Supabase signUp error:", {
          message: error.message,
          code: error.code,
          status: error.status,
        });
        const friendlyMessage = getFriendlySignUpError(error.message);
        setErrorMessage(
          process.env.NODE_ENV === "development"
            ? `${friendlyMessage}\nDetail Supabase: ${error.message}${error.code ? ` (kode: ${error.code})` : ""}`
            : friendlyMessage,
        );
        return;
      }

      // Supabase dapat menyamarkan email duplikat sebagai respons tanpa error,
      // tetapi mengembalikan identities kosong ketika konfirmasi email aktif.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setErrorMessage("Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.");
        return;
      }

      // PERUBAHAN: Saat Confirm Email nonaktif, Supabase langsung membuat sesi.
      // Tutup sesi lokal dan verifikasi bahwa pengguna harus login secara manual.
      if (!data.user) {
        setErrorMessage("Supabase belum mengembalikan data akun. Periksa Authentication → Users sebelum mencoba ulang.");
        return;
      }

      if (data.session) {
        const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
        const { data: sessionCheck, error: sessionCheckError } = await supabase.auth.getSession();
        if (signOutError || sessionCheckError || sessionCheck.session) {
          setErrorMessage("Akun sudah dibuat, tetapi sesi otomatis belum berhasil ditutup. Muat ulang halaman, lalu pastikan akun belum login sebelum melanjutkan.");
          return;
        }
      }

      setNeedsEmailConfirmation(!data.session);
      setRegisteredEmail(guardianEmail.trim().toLowerCase());
      setSuccessMessage(
        data.session
          ? "Akun berhasil dibuat. Silakan masuk untuk memulai perjalanan belajarmu."
          : "Akun berhasil dibuat. Periksa email untuk konfirmasi, kemudian masuk ke CARAKA.",
      );
    } catch (caughtError) {
      const detail = caughtError instanceof Error ? caughtError.message : String(caughtError);
      console.error("[CARAKA] Network/unexpected signUp error:", detail);
      const friendlyMessage = /fetch|network|load failed/i.test(detail)
        ? "CARAKA tidak dapat terhubung ke Supabase. Periksa koneksi internet dan konfigurasi URL Supabase."
        : "Pendaftaran belum dapat diproses. Coba kembali dan periksa detail teknis.";
      setErrorMessage(
        process.env.NODE_ENV === "development"
          ? `${friendlyMessage}\nDetail: ${detail}`
          : friendlyMessage,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (registeredEmail) {
    const loginHref = `/masuk?next=${encodeURIComponent(safeStudentNext)}`;
    return (
      <section role="status" className="space-y-5 rounded-2xl border border-[#B9DFD0] bg-[#F0FAF5]/90 p-5 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-[#2F8B65] shadow-sm">
          <i className="bi bi-check2-circle" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-[#0C3846]">Pendaftaran berhasil</h2>
          <p className="mt-2 break-all text-sm font-semibold text-[#2A7387]">{registeredEmail}</p>
          <p className="mt-2 text-sm leading-6 text-[#527368]">{successMessage}</p>
        </div>
        {needsEmailConfirmation && <p className="rounded-xl bg-white/80 p-3 text-xs leading-5 text-[#527368]">Buka tautan konfirmasi yang dikirim ke email tersebut. Setelah terkonfirmasi, kembali ke CARAKA dan masuk menggunakan email serta password yang dibuat.</p>}
        <Link href={loginHref} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-5 text-sm font-bold text-white transition hover:bg-[#2A7387]">
          Lanjut ke halaman Login <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
        <button type="button" onClick={() => { setRegisteredEmail(""); setSuccessMessage(""); }} className="text-xs font-semibold text-[#65828B] hover:text-[#0C3846]">Daftarkan akun lain</button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <p className="text-xs text-[#65828B]">
        <span className="font-bold text-red-600" aria-hidden="true">
          *
        </span>{" "}
        Wajib diisi
      </p>

      <div>
        <label
          htmlFor="student-name"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Nama siswa{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="student-name"
          type="text"
          autoComplete="name"
          maxLength={80}
          value={studentName}
          onChange={(event) => {
            setStudentName(event.target.value);
            if (fieldErrors.studentName) {
              setFieldErrors((prev) => ({ ...prev, studentName: undefined }));
            }
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(fieldErrors.studentName)}
          aria-describedby={
            fieldErrors.studentName ? "register-name-error" : undefined
          }
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.studentName
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Masukkan nama siswa"
        />
        {fieldErrors.studentName && (
          <p
            id="register-name-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.studentName}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="guardian-email"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Email akun{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="guardian-email"
          type="email"
          autoComplete="email"
          value={guardianEmail}
          onChange={(event) => {
            setGuardianEmail(event.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={
            fieldErrors.email ? "register-email-error" : "register-email-hint"
          }
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.email
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Masukkan email"
        />
        {fieldErrors.email && (
          <p
            id="register-email-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.email}
          </p>
        )}
        <p
          id="register-email-hint"
          className="mt-2 text-xs leading-5 text-[#65828B]"
        >
          Gunakan email aktif milik siswa atau wali. Kontak wali dapat diisi terpisah setelah masuk.
        </p>
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Password{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={
            fieldErrors.password ? "register-password-error" : undefined
          }
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.password
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Minimal 8 karakter"
        />
        {fieldErrors.password && (
          <p
            id="register-password-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.password}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Konfirmasi password{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: undefined,
              }));
            }
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(fieldErrors.confirmPassword)}
          aria-describedby={
            fieldErrors.confirmPassword
              ? "register-confirm-password-error"
              : undefined
          }
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.confirmPassword
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Ulangi password"
        />
        {fieldErrors.confirmPassword && (
          <p
            id="register-confirm-password-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      {!configured && (
        <p
          role="status"
          className="rounded-xl border border-[#E7D6A9] bg-[#FFF8E8] p-3 text-sm leading-6 text-[#76551B]"
        >
          Autentikasi Supabase belum dikonfigurasi.
        </p>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50/90 p-3 text-sm leading-5 text-red-700"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5]/90 p-3 text-sm leading-5 text-[#27634B]"
        >
          {successMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !configured}
        className="min-h-12 w-full rounded-xl bg-[#0C3846] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Membuat akun..." : "Buat akun siswa"}
      </button>

      <p className="text-center text-sm text-[#65828B]">
        Sudah memiliki akun?{" "}
        <Link
          href={`/masuk?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-[#2A7387] hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
