import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import StudentShell from "@/components/student/StudentShell";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const instant = false; // PERUBAHAN: Gate autentikasi memakai data request dan tidak diprerender.

export default function StudentDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-[55vh] items-center justify-center text-sm text-[#65828B]" role="status">Menyiapkan ruang belajar...</div>}>
      <StudentDashboardGate>{children}</StudentDashboardGate>
    </Suspense>
  );
}

async function StudentDashboardGate({ children }: { children: ReactNode }) {
  // PERUBAHAN: Tunda pemeriksaan sesi hingga request berjalan, di dalam Suspense.
  await connection();

  const context = await getAuthenticatedContext();
  if (!context) redirect(`/masuk?next=${encodeURIComponent("/dashboard")}`);
  if (context.role === "admin") redirect("/admin");

  const { data: profile } = await context.supabase
    .from("student_profiles")
    .select("full_name, avatar_path")
    .eq("id", context.user.id)
    .maybeSingle();

  const avatarPath = typeof profile?.avatar_path === "string" ? profile.avatar_path : null;
  const { data: avatarData } = avatarPath
    ? await context.supabase.storage.from("student-avatars").createSignedUrl(avatarPath, 60 * 60)
    : { data: null };

  const metadataName = typeof context.user.user_metadata?.full_name === "string"
    ? context.user.user_metadata.full_name
    : "";

  return (
    <StudentShell
      studentName={String(profile?.full_name || metadataName || "Siswa CARAKA")}
      email={context.user.email ?? "Email tidak tersedia"}
      avatarUrl={avatarData?.signedUrl ?? null}
      userId={context.user.id}
    >
      {children}
    </StudentShell>
  );
}
