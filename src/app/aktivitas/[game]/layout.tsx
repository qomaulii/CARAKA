import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import StudentProfileProvider from "@/components/StudentProfileProvider";
import StudentShell from "@/components/student/StudentShell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getUserRoleFromSupabase } from "@/lib/auth/roles";

// PERUBAHAN: Gate aktivitas memakai sesi pengguna saat request.
export const instant = false;

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ game: string }>;
};

export default function StudentActivityLayout({ children, params }: LayoutProps) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm text-[#65828B]" role="status">Memeriksa akun siswa...</div>}>
      <StudentActivityGate params={params}>{children}</StudentActivityGate>
    </Suspense>
  );
}

async function StudentActivityGate({ children, params }: LayoutProps) {
  // PERUBAHAN: Akses request-time berjalan di dalam batas Suspense.
  await connection();
  const { game } = await params;
  const targetPath = `/aktivitas/${encodeURIComponent(game)}`;
  if (!["knowledge", "creativity", "self-expression"].includes(game)) notFound();
  if (!isSupabaseConfigured()) redirect(`/masuk?next=${encodeURIComponent(targetPath)}`);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(targetPath)}`);

  const role = await getUserRoleFromSupabase(supabase, user.id);
  if (role === "admin") redirect("/admin");

  const { data: profile } = await supabase
    .from("student_profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const name = String(profile?.full_name ?? user.user_metadata?.full_name ?? "Siswa CARAKA");

  return (
    <StudentProfileProvider profile={{ userId: user.id, fullName: name }}>
      <StudentShell studentName={name} email={user.email ?? "Email tidak tersedia"} userId={user.id}>
        {children}
      </StudentShell>
    </StudentProfileProvider>
  );
}
