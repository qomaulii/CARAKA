import type { Metadata } from "next";
import { Suspense } from "react";
import AdminStudentsClient from "@/components/admin/AdminStudentsClient";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { fetchAdminDashboardData } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Manajemen Siswa",
};

export default function AdminStudentsPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminStudentsContent />
    </Suspense>
  );
}

async function AdminStudentsContent() {
  const { supabase } = await requireAdmin("/admin/siswa");
  const dataset = await fetchAdminDashboardData(supabase);

  return <AdminStudentsClient dataset={dataset} />;
}
