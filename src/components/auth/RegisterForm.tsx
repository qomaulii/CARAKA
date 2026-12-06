"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { isValidEmailFormat } from "@/lib/auth/validation";

interface RegisterFieldErrors {
  studentName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [studentName, setStudentName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const configured = isSupabaseConfigured();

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
    const safeNext = safeRedirectPath(nextPath, "/aktivitas");
    const safeStudentNext =
      safeNext === "/admin" || safeNext.startsWith("/admin/")
        ? "/aktivitas"
        : safeNext;
    const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(safeStudentNext)}`;

    const { data, error } = await createClient().auth.signUp({
      email: guardianEmail.trim(),
      password,
      options: {
        emailRedirectTo: callbackUrl,
        data: {
          full_name: studentName.trim(),
        },
      },
    });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(
        "Pendaftaran belum berhasil. Periksa email, password, atau pastikan email belum terdaftar sebelumnya.",
      );
      return;
    }

    if (data.session) {
      router.replace(safeStudentNext);
      router.refresh();
      return;
    }

    setSuccessMessage(
      "Akun siswa berhasil dibuat. Buka email untuk memverifikasi akun, lalu masuk ke CARAKA. Kamu dapat melengkapi kelas kapan saja melalui Edit Biodata.",
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
          className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#173B46] outline-none focus:ring-2 ${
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
          Email{" "}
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
          className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#173B46] outline-none focus:ring-2 ${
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
          Gunakan email orang tua atau wali yang mendampingi siswa. Kelas dapat
          diisi setelah masuk melalui menu Edit Biodata.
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
          className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#173B46] outline-none focus:ring-2 ${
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
          className={`min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#173B46] outline-none focus:ring-2 ${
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
          Autentikasi belum aktif. Administrator perlu mengatur URL dan
          publishable key Supabase sebelum pendaftaran atau login digunakan.
        </p>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700"
        >
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-3 text-sm leading-6 text-[#27634B]"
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
