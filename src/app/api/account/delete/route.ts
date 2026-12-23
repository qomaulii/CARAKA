import { NextResponse } from "next/server";
import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const userClient = await createClient();
  const { data: { user }, error: userError } = await userClient.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Sesi masuk tidak ditemukan. Silakan masuk kembali." }, { status: 401 });
  }

  const { data: roleRecord, error: roleError } = await userClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError) {
    return NextResponse.json({ error: "Peran akun belum dapat diverifikasi. Akun tidak dihapus." }, { status: 503 });
  }
  if (roleRecord?.role !== "student") {
    return NextResponse.json({ error: "Penghapusan akun dari menu ini hanya tersedia untuk akun siswa." }, { status: 403 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Fitur penghapusan akun belum dikonfigurasi oleh pengelola CARAKA." }, { status: 503 });
  }

  const adminClient = createSupabaseAdminClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Hapus foto profil privat sebelum akun Auth dihapus. Baris profil dan sesi belajar
  // akan ikut terhapus melalui foreign key ON DELETE CASCADE pada skema CARAKA.
  const { data: profile } = await userClient
    .from("student_profiles")
    .select("avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  if (typeof profile?.avatar_path === "string" && profile.avatar_path.trim()) {
    const { error: storageError } = await adminClient.storage
      .from("student-avatars")
      .remove([profile.avatar_path]);
    if (storageError) {
      return NextResponse.json({ error: "Foto profil belum berhasil dihapus. Akun belum dihapus agar tidak meninggalkan berkas pribadi." }, { status: 500 });
    }
  }

  const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);
  if (deleteError) {
    return NextResponse.json({ error: "Akun belum berhasil dihapus. Data tetap dipertahankan; silakan coba kembali atau hubungi pengelola CARAKA." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
