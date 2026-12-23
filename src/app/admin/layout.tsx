import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { AdminLoadingSkeleton } from "@/components/admin/AdminStateViews";
import { requireAdmin } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: {
    default: "Dashboard Admin",
    template: "%s | Admin CARAKA",
  },
  description: "Panel pengelolaan dan analitik pembelajaran CARAKA.",
};

export const instant = false; // PERUBAHAN: Gate autentikasi memakai data request dan tidak diprerender.

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7FBFC] p-6 sm:p-10">
          <div className="mx-auto max-w-7xl">
            <AdminLoadingSkeleton />
          </div>
        </div>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const { user } = await requireAdmin("/admin");

  return (
    <AdminShell adminEmail={user.email ?? "Admin CARAKA"}>
      {children}
    </AdminShell>
  );
}
