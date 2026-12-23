import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// PERUBAHAN: Next.js 16 menggunakan konvensi proxy.ts untuk penyegaran sesi.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/", // PERUBAHAN: segarkan sesi juga saat pengguna membuka domain utama. 
    "/admin",
    "/admin/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/aktivitas/:path*",
    "/masuk",
    "/daftar",
    "/profil",
    "/auth/:path*",
  ],
};
