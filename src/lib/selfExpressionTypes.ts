
export type SelfExpressionGrade = 3 | 4 | 5 | 6;

export type SelfExpressionScenarioAgeBand = "kelas-3-4" | "kelas-5-6";

export type SelfExpressionAgeBand =
  | SelfExpressionScenarioAgeBand
  | "umum";

export type SelfExpressionComplexity = "simple" | "medium" | "complex";

export type SelfExpressionInputMode = "writing" | "speech-to-text";

export type SelfExpressionFinishReason = "manual" | "timer";

export type SelfExpressionEvaluationStatus =
  | "constructive"
  | "needs-guidance"
  | "unsafe"
  | "incomplete";

// PERUBAHAN: kategori ilustrasi untuk mengelompokkan visual skenario.
export type SelfExpressionVisualCategory =
  | "friendship"
  | "school"
  | "family"
  | "environment"
  | "responsibility"
  | "cooperation"
  | "honesty"
  | "digital"
  | "safety"
  | "community";

export interface SelfExpressionEvaluationGuide {
  acceptableActionTerms: string[];
  unsafeActionTerms: string[];
  safeAlternative: string;
  constructiveFeedback: string;
  improvementFeedback: string;
  safetyFeedback: string;
}

export interface SelfExpressionEvaluationResult {
  status: SelfExpressionEvaluationStatus;
  message: string;
  matchedActionTerms: string[];
}

export interface SelfExpressionScenario {
  id: string;
  title: string;

  // Kelompok usia tetap dipertahankan untuk kompatibilitas profil lama.
  ageBand: SelfExpressionScenarioAgeBand;

  // PERUBAHAN: kelas individual untuk distribusi 50 skenario per kelas.
  // Sementara opsional karena bank sembilan skenario lama belum diperbarui.
  grade?: SelfExpressionGrade;

  complexity: SelfExpressionComplexity;
  situation: string;
  questions: [string, string, string];
  scenarioKeywords: string[];
  guidancePrompts: string[];

  // PERUBAHAN: kategori visual untuk pemilihan ilustrasi.
  visualCategory?: SelfExpressionVisualCategory;

  evaluationGuide?: SelfExpressionEvaluationGuide;
}

export interface SelfExpressionIndicators {
  matchedScenarioTerms: string[];
  scenarioRelevanceCount: number;
  hasFeelingExpression: boolean;
  hasOpinionExpression: boolean;
  hasActionChoice: boolean;
  hasReason: boolean;
  completedDimensionsCount: number;
  wordCount: number;
  characterCount: number;
  isIncompleteResponse: boolean;
}

export interface SelfExpressionSessionRecord {
  schemaVersion: 1;
  sessionId: string;
  activity: "self-expression";
  grade: SelfExpressionGrade | null;
  ageBand: SelfExpressionAgeBand;
  scenarioId: string;
  scenarioTitle: string;
  complexityUsed: SelfExpressionComplexity;
  responseText: string;
  inputModes: SelfExpressionInputMode[];
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  assistanceCount: number;
  assistanceShown: string[];
  finishReason: SelfExpressionFinishReason;
  indicators: SelfExpressionIndicators;
  evaluation?: SelfExpressionEvaluationResult;
}

export interface SelfExpressionProfile {
  ageBand: SelfExpressionAgeBand;
  grade: SelfExpressionGrade | null;
  complexity: SelfExpressionComplexity;
  lowIndicatorStreak: number;
  sessionsCompleted: number;
  recentScenarioIds: string[];
  updatedAt: string;
}
