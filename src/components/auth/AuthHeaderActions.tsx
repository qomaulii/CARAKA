"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserRoleFromSupabase, type UserRole } from "@/lib/auth/roles";

const AUTH_CHECK_TIMEOUT_MS = 8000;

export default function AuthHeaderActions({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>("student");
  const [loaded, setLoaded] = useState(!configured);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!configured) return;

    const supabase = createClient();
    let mounted = true;
    let initialCheckFinished = false;

    // PERUBAHAN: Header tidak menggantung tanpa batas saat permintaan auth gagal.
    const timeoutId = window.setTimeout(() => {
      if (!mounted || initialCheckFinished) return;
      setEmail(null);
      setRole("student");
      setLoaded(true);
    }, AUTH_CHECK_TIMEOUT_MS);

    async function syncAuthUser(user: { id: string; email?: string } | null) {
      if (!mounted) return;
      if (!user) {
        setEmail(null);
        setRole("student");
        setLoaded(true);
        return;
      }

      const resolvedRole = await getUserRoleFromSupabase(supabase, user.id);
      if (!mounted) return;
      setEmail(user.email ?? null);
      setRole(resolvedRole);
      setLoaded(true);
    }

    // PERUBAHAN: Tangani error dan pastikan state loading selalu diselesaikan.
    async function loadInitialUser() {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;
        await syncAuthUser(data.user ?? null);
      } catch {
        if (mounted) {
          setEmail(null);
          setRole("student");
          setLoaded(true);
        }
      } finally {
        initialCheckFinished = true;
        window.clearTimeout(timeoutId);
      }
    }

    void loadInitialUser();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncAuthUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      window.clearTimeout(timeoutId);
      data.subscription.unsubscribe();
    };
  }, [configured]);

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    setSigningOut(true);
    const { error } = await createClient().auth.signOut();
    setSigningOut(false);

    if (!error) {
      setEmail(null);
      onNavigate?.();
      router.push("/");
      router.refresh();
    }
  }

  if (!loaded) {
    return (
      <span className="hidden text-sm text-[#65828B] sm:inline" role="status" aria-live="polite">
        Memeriksa akun...
      </span>
    );
  }

  if (!email) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/masuk"
          onClick={onNavigate}
          className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-[#0C3846] transition hover:bg-[#E4F4F8]"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          onClick={onNavigate}
          className="inline-flex h-10 items-center rounded-full border border-[#DCEBF0] bg-white/90 px-4 text-sm font-semibold text-[#0C3846] transition hover:border-[#2A7387] hover:bg-white"
        >
          Daftar
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {role === "admin" ? (
        <Link
          href="/admin"
          onClick={onNavigate}
          className="inline-flex h-10 items-center rounded-full bg-[#E4F4F8] px-4 text-sm font-semibold text-[#0C3846] transition hover:bg-[#D3EAF1]"
        >
          Dashboard Admin
        </Link>
      ) : (
        <Link
          href="/profil"
          onClick={onNavigate}
          className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-[#0C3846] transition hover:bg-[#E4F4F8]"
        >
          Edit Biodata
        </Link>
      )}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="h-10 rounded-full border border-[#DCEBF0] bg-white/90 px-4 text-sm font-semibold text-[#526F78] transition hover:border-[#2A7387] disabled:opacity-60"
      >
        {signingOut ? "Keluar..." : "Keluar"}
      </button>
    </div>
  );
}
