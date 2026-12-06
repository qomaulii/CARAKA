import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AdminDataset,
  AdminLearningSessionRow,
  AdminStudentRow,
  DifficultyChange,
  StudentGrade,
} from "@/lib/admin/types";
import type { ActivityType } from "@/lib/activityStorage";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeNullableGrade(value: unknown): StudentGrade | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (num === 3 || num === 4 || num === 5 || num === 6) return num;
  return null;
}

function normalizeSessionGrade(value: unknown): StudentGrade {
  const num = Number(value);
  if (num === 4 || num === 5 || num === 6) return num;
  return 3;
}

function normalizeRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function mapStudentRow(row: Record<string, unknown>): AdminStudentRow {
  return {
    id: String(row.id ?? ""),
    full_name: String(row.full_name ?? "Siswa"),
    grade: normalizeNullableGrade(row.grade),
    email: typeof row.email === "string" ? row.email : null,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? row.created_at ?? ""),
  };
}

function mapSessionRow(row: Record<string, unknown>): AdminLearningSessionRow {
  const activity = row.activity_type;
  const activityType: ActivityType =
    activity === "creativity" || activity === "self-expression"
      ? activity
      : "knowledge";

  const change = row.difficulty_change;
  const difficultyChange: DifficultyChange | null =
    change === "increased" ||
    change === "maintained" ||
    change === "decreased" ||
    change === "initial"
      ? change
      : null;

  return {
    id: String(row.id ?? ""),
    client_session_id: String(row.client_session_id ?? ""),
    user_id: String(row.user_id ?? ""),
    activity_type: activityType,
    grade: normalizeSessionGrade(row.grade),
    completed_at: String(row.completed_at ?? ""),
    duration_seconds:
      typeof row.duration_seconds === "number" ? row.duration_seconds : null,
    category: typeof row.category === "string" ? row.category : null,
    difficulty_before:
      typeof row.difficulty_before === "string" ? row.difficulty_before : null,
    difficulty_after:
      typeof row.difficulty_after === "string" ? row.difficulty_after : null,
    difficulty_change: difficultyChange,
    total_items: typeof row.total_items === "number" ? row.total_items : null,
    correct_count:
      typeof row.correct_count === "number" ? row.correct_count : null,
    accuracy:
      row.accuracy !== null && row.accuracy !== undefined
        ? Number(row.accuracy)
        : null,
    indicators: normalizeRecord(row.indicators),
    adaptive_recommendation: normalizeRecord(row.adaptive_recommendation),
  };
}

export async function fetchAdminDashboardData(
  supabase: SupabaseClient,
): Promise<AdminDataset> {
  const [studentsRes, sessionsRes] = await Promise.all([
    supabase.rpc("admin_list_students"),
    supabase
      .from("learning_sessions")
      .select(
        "id, client_session_id, user_id, activity_type, grade, completed_at, duration_seconds, category, difficulty_before, difficulty_after, difficulty_change, total_items, correct_count, accuracy, indicators, adaptive_recommendation",
      )
      .order("completed_at", { ascending: false })
      .limit(2000),
  ]);

  let students: AdminStudentRow[] = [];
  let studentsError: string | null = null;

  if (studentsRes.error) {
    studentsError =
      "Data siswa belum dapat dimuat. Pastikan migration SQL 002 (user_roles dan admin_list_students) sudah dijalankan di Supabase.";
  } else if (Array.isArray(studentsRes.data)) {
    students = studentsRes.data.map((item) =>
      mapStudentRow(item as Record<string, unknown>),
    );
  }

  let sessions: AdminLearningSessionRow[] = [];
  let sessionsError: string | null = null;

  if (sessionsRes.error) {
    sessionsError =
      "Data sesi pembelajaran belum dapat dimuat. Pastikan tabel learning_sessions dan kebijakan RLS Admin sudah dibuat di Supabase.";
  } else if (Array.isArray(sessionsRes.data)) {
    sessions = sessionsRes.data.map((item) =>
      mapSessionRow(item as Record<string, unknown>),
    );
  }

  return {
    students,
    sessions,
    studentsError,
    sessionsError,
    serverNowMs: Date.now(),
  };
}

export async function fetchAdminStudentDetail(
  supabase: SupabaseClient,
  studentId: string,
): Promise<{
  student: AdminStudentRow | null;
  sessions: AdminLearningSessionRow[];
  error: string | null;
}> {
  if (!UUID_REGEX.test(studentId)) {
    return { student: null, sessions: [], error: null };
  }

  const [studentRes, sessionsRes] = await Promise.all([
    supabase.rpc("admin_get_student", { target_user_id: studentId }),
    supabase
      .from("learning_sessions")
      .select(
        "id, client_session_id, user_id, activity_type, grade, completed_at, duration_seconds, category, difficulty_before, difficulty_after, difficulty_change, total_items, correct_count, accuracy, indicators, adaptive_recommendation",
      )
      .eq("user_id", studentId)
      .order("completed_at", { ascending: false })
      .limit(500),
  ]);

  if (studentRes.error) {
    return {
      student: null,
      sessions: [],
      error:
        "Detail siswa belum dapat dimuat. Pastikan migration SQL 002 sudah diterapkan di Supabase.",
    };
  }

  const rows = Array.isArray(studentRes.data) ? studentRes.data : [];
  if (rows.length === 0) {
    return { student: null, sessions: [], error: null };
  }

  const student = mapStudentRow(rows[0] as Record<string, unknown>);
  const sessions = Array.isArray(sessionsRes.data)
    ? sessionsRes.data.map((item) =>
        mapSessionRow(item as Record<string, unknown>),
      )
    : [];

  return {
    student,
    sessions,
    error: sessionsRes.error
      ? "Sebagian riwayat sesi siswa belum dapat dimuat."
      : null,
  };
}
