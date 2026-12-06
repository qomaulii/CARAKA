import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getUserRoleFromSupabase, type UserRole } from "@/lib/auth/roles";

export interface AuthenticatedContext {
  user: User;
  role: UserRole;
  supabase: SupabaseClient;
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const role = await getUserRoleFromSupabase(supabase, user.id);

  return { user, role, supabase };
}

/**
 * Memastikan pengakses route Admin sudah terautentikasi dan memiliki role `admin`
 * dari tabel `public.user_roles` di server.
 */
export async function requireAdmin(
  nextPath = "/admin",
): Promise<AuthenticatedContext & { role: "admin" }> {
  if (!isSupabaseConfigured()) {
    redirect(`/masuk?next=${encodeURIComponent(nextPath)}`);
  }

  const context = await getAuthenticatedContext();

  if (!context) {
    redirect(`/masuk?next=${encodeURIComponent(nextPath)}`);
  }

  if (context.role !== "admin") {
    redirect("/aktivitas");
  }

  return {
    ...context,
    role: "admin",
  };
}
