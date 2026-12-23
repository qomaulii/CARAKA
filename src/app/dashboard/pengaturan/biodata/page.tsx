import StudentProfileSettingsForm, { type StudentSettingsProfile } from "@/components/student/StudentProfileSettingsForm";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata = { title: "Edit Biodata" };

export default async function StudentSettingsProfilePage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  const { data } = await context.supabase
    .from("student_profiles")
    .select("full_name, age, avatar_path")
    .eq("id", context.user.id)
    .maybeSingle();

  const metadataName = typeof context.user.user_metadata?.full_name === "string"
    ? context.user.user_metadata.full_name.trim()
    : "";
  const initialProfile: StudentSettingsProfile = {
    full_name: String(data?.full_name ?? metadataName),
    age: data?.age === null || data?.age === undefined ? null : Number(data.age),
    avatar_path: typeof data?.avatar_path === "string" ? data.avatar_path : null,
  };

  const { data: avatarData } = initialProfile.avatar_path
    ? await context.supabase.storage.from("student-avatars").createSignedUrl(initialProfile.avatar_path, 60 * 60)
    : { data: null };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsSubpageHeader title="Edit biodata" description="Perbarui informasi dasar yang terhubung dengan akun CARAKA." />
      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-7">
        <StudentProfileSettingsForm userId={context.user.id} initialProfile={initialProfile} initialEmail={context.user.email ?? ""} initialAvatarUrl={avatarData?.signedUrl ?? null} />
      </section>
    </div>
  );
}
