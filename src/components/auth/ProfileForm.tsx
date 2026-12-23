"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { safeRedirectPath } from "@/lib/auth/redirect";

export interface InitialStudentProfile {
  full_name: string;
}

export default function ProfileForm({
  userEmail,
  userId,
  initialProfile,
  nextPath,
  hasExplicitNext = false,
}: {
  userEmail: string;
  userId: string;
  initialProfile: InitialStudentProfile | null;
  nextPath: string;
  hasExplicitNext?: boolean;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [nameError, setNameError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameError("");
    setErrorMessage("");
    setSuccessMessage("");

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setNameError("Nama siswa wajib diisi.");
      return;
    }

    setIsSaving(true);

    const { error } = await createClient()
      .from("student_profiles")
      .upsert(
        {
          id: userId,
          full_name: trimmedName,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

    setIsSaving(false);

    if (error) {
      setErrorMessage(
        "Biodata belum berhasil disimpan. Periksa koneksi dan kebijakan akses Supabase.",
      );
      return;
    }

    setSuccessMessage("Biodata siswa berhasil disimpan.");
    router.refresh();
  }

  const resolvedNextPath = safeRedirectPath(nextPath, "/dashboard");

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="text-xs text-[#65828B]">
        <span className="font-bold text-red-600" aria-hidden="true">
          *
        </span>{" "}
        Wajib diisi. Kolom tanpa tanda bintang bersifat opsional.
      </p>

      <div>
        <label
          htmlFor="profile-name"
          className="mb-2 block text-sm font-semibold text-[#0C3846]"
        >
          Nama siswa{" "}
          <span className="font-bold text-red-600" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="profile-name"
          type="text"
          maxLength={80}
          value={fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            if (nameError) setNameError("");
          }}
          required
          aria-required="true"
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "profile-name-error" : undefined}
          className={`min-h-11 w-full rounded-xl border bg-white px-4 text-sm text-[#173B46] outline-none focus:ring-2 ${
            nameError
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-[#DCEBF0] focus:border-[#2A7387] focus:ring-[#E4F4F8]"
          }`}
          placeholder="Masukkan nama siswa"
        />
        {nameError && (
          <p
            id="profile-name-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {nameError}
          </p>
        )}
      </div>

      <div className="rounded-xl bg-[#F7FBFC] p-4">
        <p className="text-xs font-semibold tracking-wide text-[#65828B] uppercase">
          Email akun
        </p>
        <p className="mt-1 break-all text-sm font-medium text-[#0C3846]">
          {userEmail}
        </p>
        <p className="mt-2 text-xs leading-5 text-[#65828B]">
          Email ini digunakan untuk masuk dan tidak ditampilkan pada aktivitas
          siswa.
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#B9DFD0] bg-[#F0FAF5] p-4 text-sm leading-6 text-[#27634B]"
        >
          <p className="font-semibold">{successMessage}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {hasExplicitNext &&
            resolvedNextPath.startsWith("/aktivitas/") ? (
              <Link
                href={resolvedNextPath}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0C3846] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2A7387]"
              >
                Lanjutkan ke aktivitas
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-[#B9DFD0] bg-white px-4 py-2 text-xs font-semibold text-[#0C3846] transition hover:border-[#2A7387]"
            >
              Kembali ke dashboard
            </Link>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="min-h-11 w-full rounded-xl bg-[#0C3846] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Menyimpan biodata..." : "Simpan biodata"}
      </button>
    </form>
  );
}
