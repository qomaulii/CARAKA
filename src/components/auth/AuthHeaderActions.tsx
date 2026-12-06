"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserRoleFromSupabase, type UserRole } from "@/lib/auth/roles";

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
    if (!configured) {
      return;
    }

    const supabase = createClient();
    let mounted = true;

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

    supabase.auth.getUser().then(({ data }) => {
      void syncAuthUser(data.user ?? null);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncAuthUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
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
    return <span className="hidden text-sm text-[#65828B] sm:inline">Memeriksa akun...</span>;
  }

  if (!email) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/masuk"
          onClick={onNavigate}
          className="rounded-xl px-3 py-2 text-sm font-semibold text-[#0C3846] transition hover:bg-[#E4F4F8]"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          onClick={onNavigate}
          className="rounded-xl border border-[#DCEBF0] bg-white px-3 py-2 text-sm font-semibold text-[#2A7387] transition hover:border-[#9FD3E3]"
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
          className="rounded-xl bg-[#E4F4F8] px-3 py-2 text-sm font-semibold text-[#0C3846] transition hover:bg-[#D4EAF0]"
        >
          Dashboard Admin
        </Link>
      ) : (
        <Link
          href="/profil"
          onClick={onNavigate}
          className="rounded-xl px-3 py-2 text-sm font-semibold text-[#0C3846] transition hover:bg-[#E4F4F8]"
        >
          Edit Biodata
        </Link>
      )}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="rounded-xl border border-[#DCEBF0] bg-white px-3 py-2 text-sm font-semibold text-[#65828B] transition hover:border-[#9FD3E3] disabled:opacity-60"
      >
        {signingOut ? "Keluar..." : "Keluar"}
      </button>
    </div>
  );
}
