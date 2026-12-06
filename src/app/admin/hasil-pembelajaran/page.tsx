import type { Metadata } from "next";
import { Suspense } from "react";
import AdminResultsClient from "@/components/admin/AdminResultsClient";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { fetchAdminDashboardData } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Hasil Pembelajaran",
};

export default function AdminResultsPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminResultsContent />
    </Suspense>
  );
}

async function AdminResultsContent() {
  const { supabase } = await requireAdmin("/admin/hasil-pembelajaran");
  const dataset = await fetchAdminDashboardData(supabase);

  return <AdminResultsClient dataset={dataset} serverNowMs={dataset.serverNowMs} />;
}
