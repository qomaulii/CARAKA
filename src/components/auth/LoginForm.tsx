"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  getUserRoleFromSupabase,
  resolvePostLoginRedirect,
} from "@/lib/auth/roles";
import { isValidEmailFormat } from "@/lib/auth/validation";

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const configured = isSupabaseConfigured();

  function validate(): LoginFieldErrors {
    const errors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email wajib diisi.";
    } else if (!isValidEmailFormat(trimmedEmail)) {
      errors.email = "Format email tidak valid. Contoh: nama@email.com.";
    }

    if (!password) {
      errors.password = "Password wajib diisi.";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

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
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setIsSubmitting(false);
      setErrorMessage(
        "Email atau password tidak sesuai. Periksa kembali informasi akun Anda.",
      );
      return;
    }

    const role = await getUserRoleFromSupabase(supabase, data.user.id);
    setIsSubmitting(false);

    router.replace(resolvePostLoginRedirect(role, nextPath));
    router.refresh();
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
          htmlFor="login-email"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Email{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.email
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Masukkan email"
        />
        {fieldErrors.email && (
          <p
            id="login-email-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Password{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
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
            fieldErrors.password ? "login-password-error" : undefined
          }
          className={`min-h-12 w-full rounded-xl border bg-white/85 px-4 text-sm text-[#173B46] shadow-[inset_0_1px_2px_rgba(12,56,70,0.04)] outline-none backdrop-blur-sm transition focus:ring-2 ${
            fieldErrors.password
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Masukkan password"
        />
        {fieldErrors.password && (
          <p
            id="login-password-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.password}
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
          className="rounded-xl border border-red-200 bg-red-50/90 p-3 text-sm leading-5 text-red-700"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !configured}
        className="min-h-12 w-full rounded-xl bg-[#0C3846] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Memeriksa akun..." : "Masuk ke CARAKA"}
      </button>

      <p className="text-center text-sm text-[#65828B]">
        Belum memiliki akun siswa?{" "}
        <Link
          href={`/daftar?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-[#2A7387] hover:underline"
        >
          Daftar di sini
        </Link>
      </p>
    </form>
  );
}
