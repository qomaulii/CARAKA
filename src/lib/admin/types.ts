import type { ActivityType } from "@/lib/activityStorage";

export type StudentGrade = 3 | 4 | 5 | 6;
export type PeriodFilter = "all" | "7d" | "30d" | "90d";
export type GradeFilter = "all" | StudentGrade;
export type DifficultyChange = "increased" | "maintained" | "decreased" | "initial";

export interface AdminStudentRow {
  id: string;
  full_name: string;
  grade: StudentGrade | null;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminLearningSessionRow {
  id: string;
  client_session_id: string;
  user_id: string;
  activity_type: ActivityType;
  grade: StudentGrade;
  completed_at: string;
  duration_seconds: number | null;
  category: string | null;
  difficulty_before: string | null;
  difficulty_after: string | null;
  difficulty_change: DifficultyChange | null;
  total_items: number | null;
  correct_count: number | null;
  accuracy: number | null;
  indicators: Record<string, unknown>;
  adaptive_recommendation: Record<string, unknown>;
}

export interface AdminDataset {
  students: AdminStudentRow[];
  sessions: AdminLearningSessionRow[];
  studentsError: string | null;
  sessionsError: string | null;
  serverNowMs: number;
}
