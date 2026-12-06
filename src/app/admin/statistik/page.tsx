import type { Metadata } from "next";
import { Suspense } from "react";
import AdminStatisticsClient from "@/components/admin/AdminStatisticsClient";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { fetchAdminDashboardData } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Statistik & Adaptasi",
};

export default function AdminStatisticsPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminStatisticsContent />
    </Suspense>
  );
}

async function AdminStatisticsContent() {
  const { supabase } = await requireAdmin("/admin/statistik");
  const dataset = await fetchAdminDashboardData(supabase);

  return <AdminStatisticsClient dataset={dataset} serverNowMs={dataset.serverNowMs} />;
}
