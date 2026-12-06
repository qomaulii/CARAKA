import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserScopedStorageKey } from "@/lib/userScopedStorage";
import type { ActivityComplexity, ActivityType, LearningDifficulty } from "@/lib/activityStorage";

export type LearningDifficultyChange =
  | "increased"
  | "maintained"
  | "decreased"
  | "initial";

export interface LearningSessionPayload {
  clientSessionId: string;
  activityType: ActivityType;
  grade: 3 | 4 | 5 | 6;
  completedAt: string;
  durationSeconds: number | null;
  category: string | null;
  difficultyBefore: string | null;
  difficultyAfter: string | null;
  difficultyChange: LearningDifficultyChange | null;
  totalItems: number | null;
  correctCount: number | null;
  accuracy: number | null;
  indicators: Record<string, unknown>;
  adaptiveRecommendation: Record<string, unknown>;
}

const PENDING_SYNC_STORAGE_KEY = "learning-sessions:pending-sync:v1";
const MAX_PENDING_SYNC = 50;

const DIFFICULTY_RANK: Record<LearningDifficulty, number> = {
  Mudah: 1,
  Sedang: 2,
  Menantang: 3,
};

const COMPLEXITY_RANK: Record<ActivityComplexity, number> = {
  simple: 1,
  medium: 2,
  complex: 3,
};

export function computeKnowledgeDifficultyChange(
  before: LearningDifficulty | null,
  after: LearningDifficulty,
): LearningDifficultyChange {
  if (!before) return "initial";
  const diff = DIFFICULTY_RANK[after] - DIFFICULTY_RANK[before];
  if (diff > 0) return "increased";
  if (diff < 0) return "decreased";
  return "maintained";
}

export function computeComplexityChange(
  before: ActivityComplexity,
  after: ActivityComplexity,
): LearningDifficultyChange {
  const diff = COMPLEXITY_RANK[after] - COMPLEXITY_RANK[before];
  if (diff > 0) return "increased";
  if (diff < 0) return "decreased";
  return "maintained";
}

function loadPendingSessions(userId: string): LearningSessionPayload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(
      getUserScopedStorageKey(userId, PENDING_SYNC_STORAGE_KEY),
    );
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LearningSessionPayload[]) : [];
  } catch {
    return [];
  }
}

function savePendingSessions(
  userId: string,
  items: LearningSessionPayload[],
): void {
  if (typeof window === "undefined") return;
  try {
    const key = getUserScopedStorageKey(userId, PENDING_SYNC_STORAGE_KEY);
    if (items.length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(
        key,
        JSON.stringify(items.slice(-MAX_PENDING_SYNC)),
      );
    }
  } catch {
    // Abaikan kegagalan penyimpanan antrean lokal agar sesi belajar tetap aman.
  }
}

function enqueuePendingSession(
  userId: string,
  payload: LearningSessionPayload,
): void {
  const existing = loadPendingSessions(userId);
  if (existing.some((item) => item.clientSessionId === payload.clientSessionId)) {
    return;
  }
  savePendingSessions(userId, [...existing, payload]);
}

function toDatabaseRow(userId: string, payload: LearningSessionPayload) {
  return {
    client_session_id: payload.clientSessionId,
    user_id: userId,
    activity_type: payload.activityType,
    grade: payload.grade,
    completed_at: payload.completedAt,
    duration_seconds: payload.durationSeconds,
    category: payload.category,
    difficulty_before: payload.difficultyBefore,
    difficulty_after: payload.difficultyAfter,
    difficulty_change: payload.difficultyChange,
    total_items: payload.totalItems,
    correct_count: payload.correctCount,
    accuracy: payload.accuracy,
    indicators: payload.indicators,
    adaptive_recommendation: payload.adaptiveRecommendation,
  };
}

export async function flushPendingLearningSessions(
  userId: string,
): Promise<void> {
  if (typeof window === "undefined" || !userId || !isSupabaseConfigured()) {
    return;
  }

  const pending = loadPendingSessions(userId);
  if (pending.length === 0) return;

  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("learning_sessions")
      .upsert(
        pending.map((item) => toDatabaseRow(userId, item)),
        { onConflict: "user_id,client_session_id", ignoreDuplicates: true },
      );

    if (!error) {
      savePendingSessions(userId, []);
    }
  } catch {
    // Pertahankan antrean untuk dicoba lagi di lain waktu.
  }
}

export async function syncLearningSession(
  payload: LearningSessionPayload,
  userId: string,
): Promise<{ synced: boolean; error?: string }> {
  if (typeof window === "undefined" || !userId) {
    return { synced: false };
  }

  if (!isSupabaseConfigured()) {
    enqueuePendingSession(userId, payload);
    return { synced: false, error: "Supabase belum dikonfigurasi." };
  }

  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("learning_sessions")
      .upsert(toDatabaseRow(userId, payload), {
        onConflict: "user_id,client_session_id",
        ignoreDuplicates: true,
      });

    if (error) {
      enqueuePendingSession(userId, payload);
      console.warn("Sinkronisasi sesi ke Supabase tertunda:", error.message);
      return { synced: false, error: error.message };
    }

    // Jika sinkronisasi berhasil, coba kirim ulang antrean yang sebelumnya tertunda.
    void flushPendingLearningSessions(userId);
    return { synced: true };
  } catch (error) {
    enqueuePendingSession(userId, payload);
    const message =
      error instanceof Error ? error.message : "Gagal terhubung ke Supabase.";
    console.warn("Sinkronisasi sesi ke Supabase tertunda:", message);
    return { synced: false, error: message };
  }
}
