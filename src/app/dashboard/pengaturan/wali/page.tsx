import GuardianProfileForm, { type GuardianProfile } from "@/components/student/GuardianProfileForm";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata = { title: "Data Orang Tua / Wali" };

export default async function GuardianSettingsPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  const { data, error } = await context.supabase
    .from("guardian_profiles")
    .select("full_name, email, phone, notification_opt_in")
    .eq("user_id", context.user.id)
    .maybeSingle();

  const initialProfile: GuardianProfile | null = data ? {
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    notification_opt_in: Boolean(data.notification_opt_in),
  } : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsSubpageHeader title="Data orang tua / wali" description="Tambahkan kontak wali yang terhubung dengan akun siswa. Nomor HP bersifat opsional." />
      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-7">
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-[#E4F4F8]/65 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/85 text-[#2A7387]"><i className="bi bi-shield-check text-base" aria-hidden="true" /></span>
          <p className="text-[11px] leading-5 text-[#52717B]">Data wali disimpan sebagai informasi pendamping akun siswa, bukan sebagai akun login terpisah.</p>
        </div>
        <GuardianProfileForm userId={context.user.id} initialProfile={initialProfile} migrationReady={!error} />
      </section>
    </div>
  );
}
