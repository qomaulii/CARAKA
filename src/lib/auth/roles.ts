import type { SupabaseClient } from "@supabase/supabase-js";
import { safeRedirectPath } from "@/lib/auth/redirect";

export type UserRole = "student" | "admin";

/**
 * Membaca role pengguna langsung dari tabel `public.user_roles` di Supabase.
 * Tidak pernah mempercayai user_metadata, form, atau localStorage.
 * Jika data role belum ada atau gagal dibaca, fallback aman selalu `student`.
 */
export async function getUserRoleFromSupabase(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserRole> {
  try {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return "student";
    }

    return data.role === "admin" ? "admin" : "student";
  } catch {
    return "student";
  }
}

/**
 * Menentukan tujuan redirect setelah login berdasarkan role terverifikasi.
 */
export function resolvePostLoginRedirect(
  role: UserRole,
  requestedNext?: string | null,
): string {
  const safeNext = safeRedirectPath(
    requestedNext,
    role === "admin" ? "/admin" : "/dashboard",
  );

  if (role === "admin") {
    return safeNext === "/admin" || safeNext.startsWith("/admin/")
      ? safeNext
      : "/admin";
  }

  if (safeNext === "/admin" || safeNext.startsWith("/admin/")) {
    return "/dashboard";
  }

  return safeNext;
}
