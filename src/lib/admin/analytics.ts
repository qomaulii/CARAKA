import type {
  AdminLearningSessionRow,
  AdminStudentRow,
  DifficultyChange,
  GradeFilter,
  PeriodFilter,
  StudentGrade,
} from "@/lib/admin/types";

const GRADES: StudentGrade[] = [3, 4, 5, 6];
const ACTIVE_WINDOW_DAYS = 30;

export function getPeriodDays(period: PeriodFilter): number | null {
  if (period === "7d") return 7;
  if (period === "30d") return 30;
  if (period === "90d") return 90;
  return null;
}

export function filterSessions(
  sessions: AdminLearningSessionRow[],
  period: PeriodFilter,
  grade: GradeFilter,
  referenceNowMs: number = Date.now(),
): AdminLearningSessionRow[] {
  const days = getPeriodDays(period);
  const cutoffMs =
    days !== null ? referenceNowMs - days * 24 * 60 * 60 * 1000 : null;

  return sessions.filter((session) => {
    if (grade !== "all" && session.grade !== grade) {
      return false;
    }

    if (cutoffMs !== null) {
      const completedMs = new Date(session.completed_at).getTime();
      if (Number.isNaN(completedMs) || completedMs < cutoffMs) {
        return false;
      }
    }

    return true;
  });
}

export function computeUserSummary(
  students: AdminStudentRow[],
  sessions: AdminLearningSessionRow[],
  referenceNowMs: number = Date.now(),
) {
  const cutoff30dMs = referenceNowMs - ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const studentIds = new Set(students.map((student) => student.id));

  const activeUserIds = new Set<string>();
  for (const session of sessions) {
    const completedMs = new Date(session.completed_at).getTime();
    if (Number.isNaN(completedMs) || completedMs < cutoff30dMs) continue;
    if (studentIds.size === 0 || studentIds.has(session.user_id)) {
      activeUserIds.add(session.user_id);
    }
  }

  const gradeDistribution = GRADES.map((grade) => {
    const count = students.filter((student) => student.grade === grade).length;
    const percentage =
      students.length > 0 ? Math.round((count / students.length) * 100) : 0;
    return { grade, count, percentage };
  });

  const unassignedGradeCount = students.filter(
    (student) => student.grade === null,
  ).length;

  return {
    totalStudents: students.length,
    activeUsers30d: activeUserIds.size,
    totalSessions: sessions.length,
    gradeDistribution,
    unassignedGradeCount,
  };
}

export function computeActivityCounts(sessions: AdminLearningSessionRow[]) {
  let knowledge = 0;
  let creativity = 0;
  let selfExpression = 0;

  for (const session of sessions) {
    if (session.activity_type === "knowledge") knowledge += 1;
    else if (session.activity_type === "creativity") creativity += 1;
    else if (session.activity_type === "self-expression") selfExpression += 1;
  }

  return {
    knowledge,
    creativity,
    selfExpression,
    total: sessions.length,
  };
}

export function computeKnowledgeMetrics(sessions: AdminLearningSessionRow[]) {
  const knowledgeSessions = sessions.filter(
    (session) => session.activity_type === "knowledge",
  );

  let totalQuestions = 0;
  let totalCorrect = 0;

  const categoryMap = new Map<string, { total: number; correct: number }>();
  const difficultyDistribution: Record<"Mudah" | "Sedang" | "Menantang", number> = {
    Mudah: 0,
    Sedang: 0,
    Menantang: 0,
  };
  const difficultyChanges: Record<DifficultyChange, number> = {
    increased: 0,
    maintained: 0,
    decreased: 0,
    initial: 0,
  };

  for (const session of knowledgeSessions) {
    totalQuestions += session.total_items ?? 0;
    totalCorrect += session.correct_count ?? 0;

    if (
      session.difficulty_after === "Mudah" ||
      session.difficulty_after === "Sedang" ||
      session.difficulty_after === "Menantang"
    ) {
      difficultyDistribution[session.difficulty_after] += 1;
    }

    if (session.difficulty_change) {
      difficultyChanges[session.difficulty_change] += 1;
    }

    const breakdown = session.indicators.categoryBreakdown;
    if (Array.isArray(breakdown) && breakdown.length > 0) {
      for (const entry of breakdown) {
        if (typeof entry !== "object" || entry === null) continue;
        const item = entry as Record<string, unknown>;
        const categoryName =
          typeof item.category === "string" && item.category.trim()
            ? item.category.trim()
            : null;
        const total = typeof item.total === "number" ? item.total : 0;
        const correct = typeof item.correct === "number" ? item.correct : 0;
        if (!categoryName || total <= 0) continue;

        const current = categoryMap.get(categoryName) ?? { total: 0, correct: 0 };
        current.total += total;
        current.correct += correct;
        categoryMap.set(categoryName, current);
      }
    } else if (session.category && (session.total_items ?? 0) > 0) {
      const current = categoryMap.get(session.category) ?? {
        total: 0,
        correct: 0,
      };
      current.total += session.total_items ?? 0;
      current.correct += session.correct_count ?? 0;
      categoryMap.set(session.category, current);
    }
  }

  const categoryStats = Array.from(categoryMap.entries())
    .map(([category, stats]) => ({
      category,
      total: stats.total,
      correct: stats.correct,
      accuracy:
        stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    sessionCount: knowledgeSessions.length,
    totalQuestions,
    totalCorrect,
    averageAccuracy:
      totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : null,
    categoryStats,
    difficultyDistribution,
    difficultyChanges,
  };
}

export function computeCreativityMetrics(sessions: AdminLearningSessionRow[]) {
  const creativitySessions = sessions.filter(
    (session) => session.activity_type === "creativity",
  );

  let totalObjectsIdentified = 0;
  let totalReferenceObjects = 0;
  let reasonCompletedCount = 0;
  let totalIdeaVariety = 0;
  let assistanceUsedCount = 0;

  const complexityDistribution: Record<"simple" | "medium" | "complex", number> = {
    simple: 0,
    medium: 0,
    complex: 0,
  };
  const complexityChanges: Record<"increased" | "maintained" | "decreased", number> = {
    increased: 0,
    maintained: 0,
    decreased: 0,
  };

  for (const session of creativitySessions) {
    const mentionedCount =
      typeof session.indicators.mentionedObjectCount === "number"
        ? session.indicators.mentionedObjectCount
        : (session.correct_count ?? 0);
    const refCount =
      typeof session.indicators.referenceObjectCount === "number"
        ? session.indicators.referenceObjectCount
        : (session.total_items ?? 0);
    const ideaVariety =
      typeof session.indicators.ideaVarietyCount === "number"
        ? session.indicators.ideaVarietyCount
        : 0;
    const assistance =
      typeof session.indicators.assistanceCount === "number"
        ? session.indicators.assistanceCount
        : 0;

    totalObjectsIdentified += mentionedCount;
    totalReferenceObjects += refCount;
    totalIdeaVariety += ideaVariety;
    if (session.indicators.hasReason === true) reasonCompletedCount += 1;
    if (assistance > 0) assistanceUsedCount += 1;

    if (
      session.difficulty_after === "simple" ||
      session.difficulty_after === "medium" ||
      session.difficulty_after === "complex"
    ) {
      complexityDistribution[session.difficulty_after] += 1;
    }

    if (
      session.difficulty_change === "increased" ||
      session.difficulty_change === "maintained" ||
      session.difficulty_change === "decreased"
    ) {
      complexityChanges[session.difficulty_change] += 1;
    }
  }

  const count = creativitySessions.length;

  return {
    sessionCount: count,
    totalObjectsIdentified,
    totalReferenceObjects,
    averageObjectsIdentified:
      count > 0 ? Number((totalObjectsIdentified / count).toFixed(1)) : null,
    reasonCompletedCount,
    reasonRate: count > 0 ? Math.round((reasonCompletedCount / count) * 100) : null,
    averageIdeaVariety:
      count > 0 ? Number((totalIdeaVariety / count).toFixed(1)) : null,
    assistanceUsedCount,
    complexityDistribution,
    complexityChanges,
  };
}

export function computeSelfExpressionMetrics(
  sessions: AdminLearningSessionRow[],
) {
  const seSessions = sessions.filter(
    (session) => session.activity_type === "self-expression",
  );

  let opinionCompletedCount = 0;
  let feelingCompletedCount = 0;
  let opinionOrFeelingCount = 0;
  let actionCompletedCount = 0;
  let reasonCompletedCount = 0;
  let totalDimensions = 0;

  const evaluationBreakdown: Record<
    "constructive" | "needs-guidance" | "unsafe" | "incomplete",
    number
  > = {
    constructive: 0,
    "needs-guidance": 0,
    unsafe: 0,
    incomplete: 0,
  };

  const complexityDistribution: Record<"simple" | "medium" | "complex", number> = {
    simple: 0,
    medium: 0,
    complex: 0,
  };
  const complexityChanges: Record<"increased" | "maintained" | "decreased", number> = {
    increased: 0,
    maintained: 0,
    decreased: 0,
  };

  for (const session of seSessions) {
    const hasOpinion = session.indicators.hasOpinionExpression === true;
    const hasFeeling = session.indicators.hasFeelingExpression === true;
    const hasAction = session.indicators.hasActionChoice === true;
    const hasReason = session.indicators.hasReason === true;
    const dims =
      typeof session.indicators.completedDimensionsCount === "number"
        ? session.indicators.completedDimensionsCount
        : 0;

    if (hasOpinion) opinionCompletedCount += 1;
    if (hasFeeling) feelingCompletedCount += 1;
    if (hasOpinion || hasFeeling) opinionOrFeelingCount += 1;
    if (hasAction) actionCompletedCount += 1;
    if (hasReason) reasonCompletedCount += 1;
    totalDimensions += dims;

    const status = session.indicators.evaluationStatus;
    if (
      status === "constructive" ||
      status === "needs-guidance" ||
      status === "unsafe" ||
      status === "incomplete"
    ) {
      evaluationBreakdown[status] += 1;
    }

    if (
      session.difficulty_after === "simple" ||
      session.difficulty_after === "medium" ||
      session.difficulty_after === "complex"
    ) {
      complexityDistribution[session.difficulty_after] += 1;
    }

    if (
      session.difficulty_change === "increased" ||
      session.difficulty_change === "maintained" ||
      session.difficulty_change === "decreased"
    ) {
      complexityChanges[session.difficulty_change] += 1;
    }
  }

  const count = seSessions.length;

  return {
    sessionCount: count,
    opinionCompletedCount,
    opinionRate: count > 0 ? Math.round((opinionCompletedCount / count) * 100) : null,
    feelingCompletedCount,
    feelingRate: count > 0 ? Math.round((feelingCompletedCount / count) * 100) : null,
    opinionOrFeelingCount,
    opinionOrFeelingRate:
      count > 0 ? Math.round((opinionOrFeelingCount / count) * 100) : null,
    actionCompletedCount,
    actionRate: count > 0 ? Math.round((actionCompletedCount / count) * 100) : null,
    reasonCompletedCount,
    reasonRate: count > 0 ? Math.round((reasonCompletedCount / count) * 100) : null,
    averageDimensions:
      count > 0 ? Number((totalDimensions / count).toFixed(1)) : null,
    evaluationBreakdown,
    complexityDistribution,
    complexityChanges,
  };
}

export function computeAdaptationSummary(sessions: AdminLearningSessionRow[]) {
  const overallChanges: Record<DifficultyChange, number> = {
    increased: 0,
    maintained: 0,
    decreased: 0,
    initial: 0,
  };

  const ruleCounts = new Map<string, number>();
  const knowledgeReinforcementMap = new Map<string, number>();
  const recentRecommendations: Array<{
    id: string;
    userId: string;
    activityType: AdminLearningSessionRow["activity_type"];
    grade: StudentGrade;
    completedAt: string;
    difficultyBefore: string | null;
    difficultyAfter: string | null;
    difficultyChange: DifficultyChange | null;
    ruleId: string | null;
    message: string;
  }> = [];

  for (const session of sessions) {
    if (session.difficulty_change) {
      overallChanges[session.difficulty_change] += 1;
    }

    const rec = session.adaptive_recommendation;
    const ruleId = typeof rec.ruleId === "string" ? rec.ruleId : null;
    if (ruleId) {
      ruleCounts.set(ruleId, (ruleCounts.get(ruleId) ?? 0) + 1);
    }

    const recommendedCategory =
      typeof rec.recommendedCategory === "string"
        ? rec.recommendedCategory
        : null;
    if (session.activity_type === "knowledge" && recommendedCategory) {
      knowledgeReinforcementMap.set(
        recommendedCategory,
        (knowledgeReinforcementMap.get(recommendedCategory) ?? 0) + 1,
      );
    }

    const message =
      typeof rec.message === "string" && rec.message.trim()
        ? rec.message.trim()
        : null;

    if (message && recentRecommendations.length < 12) {
      recentRecommendations.push({
        id: session.id,
        userId: session.user_id,
        activityType: session.activity_type,
        grade: session.grade,
        completedAt: session.completed_at,
        difficultyBefore: session.difficulty_before,
        difficultyAfter: session.difficulty_after,
        difficultyChange: session.difficulty_change,
        ruleId,
        message,
      });
    }
  }

  return {
    overallChanges,
    ruleBreakdown: Array.from(ruleCounts.entries())
      .map(([ruleId, count]) => ({ ruleId, count }))
      .sort((a, b) => b.count - a.count),
    knowledgeReinforcementCategories: Array.from(
      knowledgeReinforcementMap.entries(),
    )
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    recentRecommendations,
  };
}

export function computeDailyActivitySeries(
  sessions: AdminLearningSessionRow[],
  days = 14,
  referenceNowMs: number = Date.now(),
) {
  const buckets = new Map<
    string,
    { dateKey: string; label: string; knowledge: number; creativity: number; selfExpression: number; total: number }
  >();

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(referenceNowMs - offset * 24 * 60 * 60 * 1000);
    const dateKey = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    });
    buckets.set(dateKey, {
      dateKey,
      label,
      knowledge: 0,
      creativity: 0,
      selfExpression: 0,
      total: 0,
    });
  }

  for (const session of sessions) {
    const date = new Date(session.completed_at);
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (session.activity_type === "knowledge") bucket.knowledge += 1;
    else if (session.activity_type === "creativity") bucket.creativity += 1;
    else if (session.activity_type === "self-expression") bucket.selfExpression += 1;
    bucket.total += 1;
  }

  return Array.from(buckets.values());
}

export function formatDifficultyLabel(value: string | null | undefined): string {
  if (!value) return "Belum ada";
  if (value === "simple") return "Sederhana";
  if (value === "medium") return "Menengah";
  if (value === "complex") return "Kompleks";
  return value;
}

export function formatDifficultyChangeLabel(
  change: DifficultyChange | null | undefined,
): string {
  if (change === "increased") return "Naik";
  if (change === "decreased") return "Turun";
  if (change === "maintained") return "Tetap";
  if (change === "initial") return "Asesmen awal";
  return "Tidak tersedia";
}

export function formatActivityLabel(
  activity: AdminLearningSessionRow["activity_type"],
): string {
  if (activity === "knowledge") return "Knowledge";
  if (activity === "creativity") return "Creativity";
  return "Self-Expression";
}
