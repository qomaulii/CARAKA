import AdminFeedbackClient, { type AdminFeedbackItem } from "@/components/admin/AdminFeedbackClient";
import { requireAdmin } from "@/lib/auth/server";

export const metadata = { title: "Masukan Siswa" };

export default async function AdminFeedbackPage() {
  const { supabase } = await requireAdmin("/admin/masukan");
  const [{ data: feedback, error }, { data: students }] = await Promise.all([
    supabase.from("student_feedback").select("id, user_id, category, message, status, created_at").order("created_at", { ascending: false }).limit(200),
    supabase.rpc("admin_list_students"),
  ]);

  const names = new Map<string, { name: string; email: string }>();
  for (const student of students ?? []) {
    names.set(String(student.id), { name: String(student.full_name ?? "Siswa CARAKA"), email: String(student.email ?? "") });
  }

  const items: AdminFeedbackItem[] = (feedback ?? []).map((row) => {
    const identity = names.get(String(row.user_id));
    return {
      id: String(row.id),
      user_id: String(row.user_id),
      student_name: identity?.name ?? "Siswa CARAKA",
      student_email: identity?.email ?? "",
      category: String(row.category),
      message: String(row.message),
      status: String(row.status) as AdminFeedbackItem["status"],
      created_at: String(row.created_at),
    };
  });

  return <AdminFeedbackClient initialItems={items} loadError={error ? "Data masukan belum dapat dimuat. Pastikan migration 006 sudah dijalankan." : ""} />;
}
