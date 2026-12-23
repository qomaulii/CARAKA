import StudentFeedbackForm from "@/components/student/StudentFeedbackForm";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";
import { getAuthenticatedContext } from "@/lib/auth/server";

export const metadata = { title: "Kirim Masukan" };

export default async function StudentFeedbackPage() {
  const context = await getAuthenticatedContext();
  if (!context) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsSubpageHeader title="Kirim masukan" description="Sampaikan saran, kendala, atau pengalaman penggunaan CARAKA untuk membantu proses evaluasi dan pengembangan." />
      <section className="rounded-[22px] border border-white/90 bg-white/82 p-5 shadow-[0_14px_38px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-7">
        <StudentFeedbackForm userId={context.user.id} />
      </section>
    </div>
  );
}
