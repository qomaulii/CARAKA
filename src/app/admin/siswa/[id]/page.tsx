import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminStudentDetailClient from "@/components/admin/AdminStudentDetailClient";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { fetchAdminStudentDetail } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Detail Siswa",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function AdminStudentDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminStudentDetailContent params={params} />
    </Suspense>
  );
}

async function AdminStudentDetailContent({ params }: PageProps) {
  const { id } = await params;
  const { supabase } = await requireAdmin(`/admin/siswa/${encodeURIComponent(id)}`);
  const { student, sessions, error } = await fetchAdminStudentDetail(supabase, id);

  if (!student && !error) {
    notFound();
  }

  if (!student) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-[#FFF8E8] p-6 text-sm text-[#76551B]">
        {error ?? "Data siswa tidak ditemukan."}
      </div>
    );
  }

  return (
    <AdminStudentDetailClient
      student={student}
      sessions={sessions}
      error={error}
    />
  );
}
