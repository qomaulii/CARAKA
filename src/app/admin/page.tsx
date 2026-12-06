import type { Metadata } from "next";
import { Suspense } from "react";
import AdminOverviewClient from "@/components/admin/AdminOverviewClient";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { fetchAdminDashboardData } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Ringkasan",
};

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  const { supabase } = await requireAdmin("/admin");
  const dataset = await fetchAdminDashboardData(supabase);

  return <AdminOverviewClient dataset={dataset} serverNowMs={dataset.serverNowMs} />;
}
