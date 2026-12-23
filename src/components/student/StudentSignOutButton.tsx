"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function StudentSignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setError("");
    setPending(true);
    const { error: signOutError } = await createClient().auth.signOut({ scope: "local" });
    setPending(false);
    if (signOutError) {
      setError("Belum berhasil keluar. Periksa koneksi, lalu coba kembali.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="space-y-2">
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>}
      <button type="button" onClick={signOut} disabled={pending} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F1D6D1] bg-[#FFF8F6] px-4 text-[11px] font-semibold text-[#B34D3C] transition hover:border-[#E9B8AF] hover:bg-[#FFF0EC] disabled:opacity-60">
        <i className="bi bi-box-arrow-left" aria-hidden="true" /> {pending ? "Sedang keluar..." : "Keluar dari akun"}
      </button>
    </div>
  );
}
