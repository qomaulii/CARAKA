import PasswordChangeForm from "@/components/student/PasswordChangeForm";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata = { title: "Keamanan Akun" };

export default async function AccountSecurityPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsSubpageHeader title="Keamanan akun" description="Perbarui password secara berkala dan jangan membagikannya kepada orang lain." />
      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-7">
        <h2 className="mb-5 text-[13px] font-bold text-[#0C3846]">Ubah password</h2>
        <PasswordChangeForm email={context.user.email ?? ""} />
      </section>
    </div>
  );
}
