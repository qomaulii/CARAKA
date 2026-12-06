import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import ProfileForm, {
  type InitialStudentProfile,
} from "@/components/auth/ProfileForm";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { StudentGrade } from "@/components/StudentProfileProvider";

export const metadata: Metadata = {
  title: "Edit Biodata Siswa",
  description: "Kelola nama siswa dan kelas (opsional) pada profil CARAKA.",
};

type PageProps = {
  searchParams: Promise<{ next?: string; reason?: string }>;
};

export default function ProfilePage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-[#65828B]">
          Memuat biodata siswa...
        </div>
      }
    >
      <ProfilePageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfilePageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const hasExplicitNext = Boolean(params.next);
  const nextPath = safeRedirectPath(params.next, "/aktivitas");

  if (!isSupabaseConfigured()) {
    redirect("/masuk");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/masuk?next=${encodeURIComponent(`/profil?next=${encodeURIComponent(nextPath)}`)}`,
    );
  }

  const { data } = await supabase
    .from("student_profiles")
    .select("full_name, grade")
    .eq("id", user.id)
    .maybeSingle();

  const rawGrade = data?.grade !== null && data?.grade !== undefined
    ? Number(data.grade)
    : null;
  const validGrade: StudentGrade | null =
    rawGrade !== null && [3, 4, 5, 6].includes(rawGrade)
      ? (rawGrade as StudentGrade)
      : null;

  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";

  const initialProfile: InitialStudentProfile = {
    full_name: String(data?.full_name ?? metadataName ?? ""),
    grade: validGrade,
  };

  return (
    <main className="min-h-screen bg-[#F7FBFC]">
      <SiteHeader />
      <section className="mx-auto flex max-w-6xl justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className="w-full max-w-lg rounded-3xl border border-[#DCEBF0] bg-white p-6 shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F4F8]">
            <i
              className="bi bi-person-vcard text-2xl text-[#2A7387]"
              aria-hidden="true"
            />
          </div>
          <h1 className="mt-5 text-center text-2xl font-bold text-[#0C3846]">
            Edit Biodata Siswa
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-[#65828B]">
            Perbarui nama panggilan siswa dan pilih kelas (3–6) kapan saja
            untuk menyesuaikan materi aktivitas.
          </p>

          {params.reason === "grade-required" && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-[#E7D6A9] bg-[#FFF8E8] p-3.5 text-sm leading-6 text-[#76551B]"
            >
              Pilih kelas terlebih dahulu (Kelas 3, 4, 5, atau 6) sebelum
              memulai aktivitas agar materi dan tingkat kesulitan sesuai dengan
              jenjangmu.
            </div>
          )}

          <div className="mt-7">
            <ProfileForm
              userEmail={user.email ?? "Email tidak tersedia"}
              userId={user.id}
              initialProfile={initialProfile}
              nextPath={nextPath}
              hasExplicitNext={hasExplicitNext}
            />
          </div>

          <Link
            href="/aktivitas"
            className="mt-6 block text-center text-xs font-medium text-[#65828B] hover:text-[#0C3846]"
          >
            Kembali ke dashboard siswa
          </Link>
        </div>
      </section>
    </main>
  );
}
