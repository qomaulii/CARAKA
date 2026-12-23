
"use client";

import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";
import {
  getAdaptiveLearningRecommendation,
  saveActivityHistory,
} from "@/lib/activityStorage";
import { useStudentProfile } from "@/components/StudentProfileProvider";
import { getDevelopmentLevel } from "@/lib/developmentLevel";
import {
  getKnowledgeLevelStorageKey,
  getLegacyKnowledgeLevelStorageKeys,
} from "@/lib/userScopedStorage";
import {
  computeKnowledgeDifficultyChange,
  syncLearningSession,
} from "@/lib/learningSessionsSync";
import {
  CATEGORY_OPTIONS,
  SESSION_SIZE,
  evaluateNextLearningLevel,
  getQuestionPool,
  selectInitialSessionQuestions,
  selectSessionQuestions,
  type BankQuestion,
  type CategoryFilter,
  type CategoryKey,
  type Difficulty,
  type OptionKey,
} from "@/lib/knowledge";

// ============================================================
// 1. TIPE DATA LOKAL SESI
// ============================================================

type QuizPhase = "setup" | "playing" | "result";

interface AnswerRecord {
  questionId: string;
  category: string;
  selected: string;
  correctAnswer: string;
  isCorrect: boolean;
  difficulty: Difficulty;
  question: string;
  selectedText: string;
  correctText: string;
  explanation: string;
}

interface CategoryResult {
  key: CategoryKey;
  name: string;
  description: string;
  total: number;
  correct: number;
  percentage: number;
}

const KNOWLEDGE_LEVEL_EVENT = "caraka:knowledge-level-change";

function readSavedLearningLevel(
  category: CategoryFilter,
  userId: string,
): Difficulty | null {
  const validLevels: Difficulty[] = ["Mudah", "Sedang", "Menantang"];

  try {
    const currentKey = getKnowledgeLevelStorageKey(category, userId);
    const currentValue = window.localStorage.getItem(currentKey);

    if (validLevels.includes(currentValue as Difficulty)) {
      return currentValue as Difficulty;
    }

    // Pertahankan progres lama dari key yang masih menyertakan metadata kelas.
    const legacyValues = getLegacyKnowledgeLevelStorageKeys(category, userId)
      .map((key) => window.localStorage.getItem(key))
      .filter((value): value is Difficulty =>
        validLevels.includes(value as Difficulty),
      );

    const rank: Record<Difficulty, number> = {
      Mudah: 1,
      Sedang: 2,
      Menantang: 3,
    };

    return legacyValues.sort((a, b) => rank[b] - rank[a])[0] ?? null;
  } catch (error) {
    console.error("Gagal membaca progres Knowledge:", error);
    return null;
  }
}

// ============================================================
// 5. KOMPONEN KNOWLEDGE PLAYER
// ============================================================

export default function KnowledgePlayer() {
  const { userId } = useStudentProfile();
  const [category, setCategory] = useState<CategoryFilter>("ALL");

  const [phase, setPhase] = useState<QuizPhase>("setup");
  const [setupError, setSetupError] = useState("");

  // PERBAIKAN: State peringatan harus berada di dalam komponen.
  const [historySaveWarning, setHistorySaveWarning] = useState(false);

  const [currentQuestion, setCurrentQuestion] =
    useState<BankQuestion | null>(null);

  const [remainingQuestions, setRemainingQuestions] =
    useState<BankQuestion[]>([]);

  const [answers, setAnswers] = useState<AnswerRecord[]>([]);

  const [selectedOption, setSelectedOption] =
    useState<OptionKey | null>(null);

  // PERBAIKAN: State tambahan untuk Pilihan Ganda Kompleks MCMA.
  const [selectedOptions, setSelectedOptions] = useState<OptionKey[]>([]);

  // PERBAIKAN: State jawaban Benar/Salah untuk setiap pernyataan.
  const [statementAnswers, setStatementAnswers] =
    useState<Record<number, boolean>>({});

  const [questionNumber, setQuestionNumber] = useState(1);
  const [sessionTotal, setSessionTotal] = useState(0);

  const [isChecked, setIsChecked] = useState(false);
  const [quizStartedAt, setQuizStartedAt] = useState<number | null>(null);
  const [initialLearningLevel, setInitialLearningLevel] =
    useState<Difficulty | null>(null);
  // PERUBAHAN: React berlangganan perubahan localStorage tanpa setState di dalam useEffect.
  const subscribeLearningLevel = useCallback(
    (onChange: () => void) => {
      const currentKey = getKnowledgeLevelStorageKey(category, userId);
      const legacyKeys = getLegacyKnowledgeLevelStorageKeys(category, userId);

      const handleStorage = (event: StorageEvent) => {
        if (
          event.key === null ||
          event.key === currentKey ||
          legacyKeys.includes(event.key)
        ) {
          onChange();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(KNOWLEDGE_LEVEL_EVENT, onChange);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(KNOWLEDGE_LEVEL_EVENT, onChange);
      };
    },
    [category, userId],
  );

  const getLearningLevelSnapshot = useCallback(
    () => readSavedLearningLevel(category, userId),
    [category, userId],
  );

  const savedLearningLevel = useSyncExternalStore(
    subscribeLearningLevel,
    getLearningLevelSnapshot,
    () => null,
  );
  
  // PERUBAHAN: Semua sesi memakai seluruh bank soal yang valid, tanpa pembatasan metadata kelas.

  // ==========================================================
  // 6. MEMULAI KUIS
  // ==========================================================

function startQuiz() {
  setSetupError("");
  setHistorySaveWarning(false);

  // PERUBAHAN: Seluruh bank soal tersedia sejak sesi pertama; level hanya mengatur komposisi kesulitan.
  const pool = getQuestionPool(category);

  if (pool.length === 0) {
    setSetupError(
      "Belum ada soal yang tersedia pada kategori ini.",
    );
    return;
  }

  // Tingkat adaptasi dibaca dari state yang telah dimigrasikan ke key per akun.
  const savedLevel = savedLearningLevel;

  // Jika belum ada data, sistem menggunakan komposisi asesmen awal yang sederhana.
  const sessionQuestions = savedLevel
    ? selectSessionQuestions(
        pool,
        Math.min(SESSION_SIZE, pool.length),
        savedLevel,
      )
    : selectInitialSessionQuestions(category);

  if (sessionQuestions.length === 0) {
    setSetupError("Soal belum dapat dimuat. Silakan coba kembali.");
    return;
  }

  // PERBAIKAN: Tampilkan soal pertama dari hasil pengacakan.
  setCurrentQuestion(sessionQuestions[0]);

  // PERBAIKAN: Simpan urutan soal berikutnya tanpa mengacak ulang.
  setRemainingQuestions(sessionQuestions.slice(1));

  // PERBAIKAN: Reset data aktivitas sebelumnya.
  setAnswers([]);
  setSelectedOption(null);
  setSelectedOptions([]);
  setStatementAnswers({});
  setQuestionNumber(1);
  setSessionTotal(sessionQuestions.length);
  setIsChecked(false);
  setInitialLearningLevel(savedLevel);
  setQuizStartedAt(Date.now());

  setPhase("playing");
}

  // ==========================================================
  // 7. MEMERIKSA JAWABAN
  // ==========================================================

  function checkAnswer() {
    if (!currentQuestion || isChecked) return;

    const questionType = currentQuestion.question_type ?? "single_select";
    let isCorrect = false;
    let selectedText = "";
    let correctText = "";

    if (questionType === "single_select") {
      if (selectedOption === null || !currentQuestion.options || !currentQuestion.answer) {
        return;
      }

      isCorrect = selectedOption === currentQuestion.answer;
      selectedText = `${selectedOption}. ${currentQuestion.options[selectedOption]}`;
      correctText = `${currentQuestion.answer}. ${currentQuestion.options[currentQuestion.answer]}`;
    } else if (questionType === "multiple_select") {
      const correctAnswers = currentQuestion.correct_answers ?? [];
      const options: Partial<Record<OptionKey, string>> =
        currentQuestion.options ?? {};

      if (selectedOptions.length === 0 || correctAnswers.length === 0) {
        return;
      }

      const selectedSorted = [...selectedOptions].sort();
      const correctSorted = [...correctAnswers].sort();

      isCorrect =
        selectedSorted.length === correctSorted.length &&
        selectedSorted.every((key, index) => key === correctSorted[index]);

      selectedText = selectedSorted
        .map((key) => `${key}. ${options[key] ?? ""}`)
        .join("; ");

      correctText = correctSorted
        .map((key) => `${key}. ${options[key] ?? ""}`)
        .join("; ");
    } else {
      const statements = currentQuestion.statements ?? [];

      if (
        statements.length === 0 ||
        statements.some((_, index) => statementAnswers[index] === undefined)
      ) {
        return;
      }

      isCorrect = statements.every(
        (statement, index) => statementAnswers[index] === statement.answer,
      );

      selectedText = statements
        .map(
          (statement, index) =>
            `${index + 1}. ${statementAnswers[index] ? "Benar" : "Salah"}: ${statement.text}`,
        )
        .join("; ");

      correctText = statements
        .map(
          (statement, index) =>
            `${index + 1}. ${statement.answer ? "Benar" : "Salah"}: ${statement.text}`,
        )
        .join("; ");
    }

    // Simpan ringkasan jawaban untuk riwayat dan rekap hasil.
    setAnswers((previous) => [
      ...previous,
      {
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        selected: selectedText,
        correctAnswer: correctText,
        isCorrect,
        difficulty: currentQuestion.difficulty,
        question: currentQuestion.question,
        selectedText,
        correctText,
        explanation: currentQuestion.explanation,
      },
    ]);

    setIsChecked(true);
  }

  // ==========================================================
  // 8. PERTANYAAN BERIKUTNYA
  // ==========================================================

  function nextQuestion() {
    // PERBAIKAN: Pastikan jawaban sudah diperiksa.
    if (!currentQuestion || !isChecked) {
      return;
    }

    // =========================================================
    // EVALUASI SETELAH 10 SOAL SELESAI
    // =========================================================

    if (questionNumber >= sessionTotal) {
      // Gunakan fungsi evaluasi dari lib/knowledge agar aturan adaptif terpusat.
      const nextLearningLevel = evaluateNextLearningLevel(answers);

      // Simpan tingkat belajar secara internal per akun dan kategori.
      // Hasil klasifikasi tidak ditampilkan kepada siswa.
      try {
        localStorage.setItem(
          getKnowledgeLevelStorageKey(category, userId),
          nextLearningLevel,
        );
        // PERUBAHAN: beri tahu useSyncExternalStore bahwa progres adaptasi berubah.
        window.dispatchEvent(new Event(KNOWLEDGE_LEVEL_EVENT));
      } catch (error) {
        console.error("Gagal menyimpan tingkat belajar:", error);
      }

      // PERBAIKAN: Hitung hasil keseluruhan sesi.
      const finalCorrectCount = answers.filter(
        (answer) => answer.isCorrect,
      ).length;

      const finalScore =
        answers.length > 0
          ? Math.round((finalCorrectCount / answers.length) * 100)
          : 0;

      const categoryName =
        category === "ALL"
          ? "Semua kategori"
          : CATEGORY_OPTIONS.find(
              (item) => item.key === category,
            )?.name ?? "Kategori tidak diketahui";

      const completedAt = new Date().toISOString();
      const durationSeconds = quizStartedAt
        ? Math.max(0, Math.round((Date.now() - quizStartedAt) / 1000))
        : null;

      // PERBAIKAN: Simpan riwayat pengerjaan siswa beserta metadata kategori dan kesulitan.
      const saved = saveActivityHistory({
        activity: "knowledge",
        completedAt,
        totalItems: answers.length,
        // Kelas tidak lagi menjadi atribut riwayat siswa.
        score: finalScore,
        correctCount: finalCorrectCount,
        category: categoryName,
        ...(durationSeconds !== null ? { durationSeconds } : {}),
        responses: answers.map((answer, index) => ({
          label: `Soal ${index + 1} · ${answer.category}`,
          prompt: answer.question,
          response: answer.selectedText,
          correct: answer.isCorrect,
          category: answer.category,
          difficulty: answer.difficulty,
          explanation: answer.isCorrect
            ? answer.explanation
            : `Jawaban yang tepat: ${answer.correctText}. ${answer.explanation}`,
        })),
      }, userId);

      // Sinkronkan ringkasan sesi ke Supabase agar terbaca pada Dashboard Admin.
      const sessionCategoryBreakdown = CATEGORY_OPTIONS.flatMap((item) => {
        const matched = answers.filter((answer) => answer.category === item.name);
        if (matched.length === 0) return [];
        const matchedCorrect = matched.filter((answer) => answer.isCorrect).length;
        return [
          {
            category: item.name,
            total: matched.length,
            correct: matchedCorrect,
            accuracy: Math.round((matchedCorrect / matched.length) * 100),
          },
        ];
      });

      const sessionDifficultyBreakdown = (["Mudah", "Sedang", "Menantang"] as const)
        .map((level) => {
          const matched = answers.filter((answer) => answer.difficulty === level);
          return {
            difficulty: level,
            total: matched.length,
            correct: matched.filter((answer) => answer.isCorrect).length,
          };
        })
        .filter((item) => item.total > 0);

      const sortedCategories = [...sessionCategoryBreakdown].sort(
        (a, b) => a.accuracy - b.accuracy,
      );
      const sessionWeakest = sortedCategories[0] ?? null;
      const sessionStrongest = sortedCategories[sortedCategories.length - 1] ?? null;

      const multiSessionRec = getAdaptiveLearningRecommendation(
        category === "ALL" ? undefined : categoryName,
        userId,
      );

      const clientSessionId =
        typeof window !== "undefined" && window.crypto?.randomUUID
          ? window.crypto.randomUUID()
          : `knowledge-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

      void syncLearningSession(
        {
          clientSessionId,
          activityType: "knowledge",
          completedAt,
          durationSeconds,
          category: categoryName,
          difficultyBefore: initialLearningLevel ?? "Asesmen awal",
          difficultyAfter: nextLearningLevel,
          difficultyChange: computeKnowledgeDifficultyChange(
            initialLearningLevel,
            nextLearningLevel,
          ),
          totalItems: answers.length,
          correctCount: finalCorrectCount,
          accuracy: finalScore,
          indicators: {
            categoryKey: category,
            categoryBreakdown: sessionCategoryBreakdown,
            difficultyBreakdown: sessionDifficultyBreakdown,
            weakestCategory: sessionWeakest?.category ?? null,
            weakestCategoryAccuracy: sessionWeakest?.accuracy ?? null,
            strongestCategory: sessionStrongest?.category ?? null,
            strongestCategoryAccuracy: sessionStrongest?.accuracy ?? null,
          },
          adaptiveRecommendation: {
            ruleId: "EVALUATE_NEXT_LEARNING_LEVEL",
            previousLevel: initialLearningLevel,
            nextLevel: nextLearningLevel,
            recommendedDifficulty:
              multiSessionRec?.recommendedDifficulty ?? nextLearningLevel,
            recommendedCategory:
              multiSessionRec?.recommendedCategory ??
              sessionWeakest?.category ??
              null,
            recommendedCategoryAccuracy:
              multiSessionRec?.recommendedCategoryAccuracy ??
              sessionWeakest?.accuracy ??
              null,
            message:
              multiSessionRec?.message ??
              `Sesi menghasilkan akurasi ${finalScore}% (${finalCorrectCount}/${answers.length}). Tingkat latihan berikutnya: ${nextLearningLevel}.`,
          },
        },
        userId,
      );

      setHistorySaveWarning(!saved);
      setPhase("result");
      return;
    }

    // =========================================================
    // LANJUT KE SOAL BERIKUTNYA
    // =========================================================

    // PERBAIKAN: Ambil soal sesuai urutan acak dari startQuiz().
    const next = remainingQuestions[0];

    if (!next) {
      setPhase("result");
      return;
    }

    setCurrentQuestion(next);

    // PERBAIKAN: Keluarkan soal yang sudah ditampilkan.
    setRemainingQuestions((previous) => previous.slice(1));

    // PERBAIKAN: Reset pilihan jawaban untuk soal berikutnya.
    setQuestionNumber((previous) => previous + 1);
    setSelectedOption(null);
    setSelectedOptions([]);
    setStatementAnswers({});
    setIsChecked(false);
  }

  // ==========================================================
  // 9. MENGULANG KUIS
  // ==========================================================

  function resetQuiz() {
    setCurrentQuestion(null);
    setRemainingQuestions([]);
    setAnswers([]);
    setSelectedOption(null);
    setSelectedOptions([]);
    setStatementAnswers({});
    setQuestionNumber(1);
    setSessionTotal(0);
    setIsChecked(false);
    setQuizStartedAt(null);
    setInitialLearningLevel(null);
    setSetupError("");
    setPhase("setup");
    setHistorySaveWarning(false);
  }

  // ==========================================================
  // 10. PERHITUNGAN HASIL
  // ==========================================================

  const correctCount = answers.filter(
    (answer) => answer.isCorrect,
  ).length;

  const score =
    answers.length > 0
      ? Math.round((correctCount / answers.length) * 100)
      : 0;
  // PERUBAHAN: angka disimpan untuk laporan, sedangkan siswa melihat tingkat perkembangan.
  const development = getDevelopmentLevel(score);

  // PERBAIKAN: Hasil setiap kategori dihitung terpisah.
  const categoryResults: CategoryResult[] = CATEGORY_OPTIONS.flatMap(
    (item) => {
      const categoryAnswers = answers.filter(
        (answer) => answer.category === item.name,
      );

      if (categoryAnswers.length === 0) return [];

      const correct = categoryAnswers.filter(
        (answer) => answer.isCorrect,
      ).length;

      return [
        {
          key: item.key,
          name: item.name,
          description: item.description,
          total: categoryAnswers.length,
          correct,
          percentage: Math.round(
            (correct / categoryAnswers.length) * 100,
          ),
        },
      ];
    },
  );

  // Kategori dengan persentase jawaban benar terendah.
  const weakestCategory = [...categoryResults].sort(
    (a, b) => a.percentage - b.percentage,
  )[0];

  // Progres berdasarkan jumlah jawaban yang sudah diperiksa.
  const progress =
    sessionTotal > 0
      ? Math.round((answers.length / sessionTotal) * 100)
      : 0;

  // ==========================================================
  // 11. TAMPILAN
  // ==========================================================

  return (
    <main className="student-game-page min-h-[calc(100vh-60px)] bg-transparent">

      <section className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/dashboard/aktivitas"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4E6B75] transition hover:text-[#0C3846]"
          >
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Kembali ke aktivitas
          </Link>


        </div>

        <div className="mt-4 rounded-2xl border border-white/90 bg-white/82 p-5 shadow-[0_12px_34px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:p-6">

          {/* HEADER AKTIVITAS */}
          <div className="flex flex-col gap-4 border-b border-[#EBF4F7] pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EBF4F7]">
                <i
                  className="bi bi-lightbulb text-2xl text-[#2A7387]"
                  aria-hidden="true"
                />
              </div>

              <div>
                <p className="text-xs font-bold tracking-wider text-[#2A7387] uppercase">
                  Aktivitas 01
                </p>

                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                  Knowledge
                </h1>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-6 text-[#4E6B75]">
              Uji pengetahuanmu melalui pertanyaan dari berbagai bidang
              pembelajaran. Hasil seluruh sesi akan membantu menyesuaikan tingkat
              kesulitan latihan berikutnya.
            </p>
          </div>

          {/* ==================================================
              HALAMAN PERSIAPAN
          ================================================== */}

          {phase === "setup" && (
            <div className="mt-8 grid gap-6">
              <div className="rounded-xl border border-white/80 bg-white/65 p-5 shadow-[0_12px_34px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-6">
                <h2 className="text-lg font-bold text-[#0C3846]">
                  Siapkan aktivitasmu
                </h2>

                {/* PERBAIKAN: Siswa cukup memilih topik yang ingin dipelajari. */}
                <div className="mt-5">
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold text-[#0C3846]"
                  >
                    Mau belajar apa hari ini?
                  </label>

                  <select
                    id="category"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value as CategoryFilter);
                      setSetupError("");
                    }}
                    className="w-full rounded-lg border border-[#D5E4E9] bg-white px-4 py-3 text-sm text-[#0C3846] outline-none transition focus:border-[#2A7387] focus:ring-2 focus:ring-[#EBF4F7]"
                  >
                    <option value="ALL">Semua kategori</option>
                    {CATEGORY_OPTIONS.map((item) => (
                      <option key={item.key} value={item.key}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-xs leading-5 text-[#4E6B75]">
                    Sesi pertama dimulai dari materi dasar. Setelah kamu menjawab,
                    CARAKA menyesuaikan tantangan berikutnya berdasarkan hasilmu.
                  </p>
                </div>

                {/* PETUNJUK */}
                <div className="mt-5 rounded-lg border border-[#D5E4E9] bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0C3846]">
                    <i
                      className="bi bi-info-circle text-[#2A7387]"
                      aria-hidden="true"
                    />
                    Petunjuk aktivitas
                  </div>

                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#4E6B75]">
                    <li>
                      • Jawab pertanyaan satu per satu sesuai pemahamanmu.
                    </li>
                    <li>
                      • Pilih satu jawaban yang paling tepat.
                    </li>
                    <li>
                      • Pelajari pembahasan setelah memeriksa jawaban.
                    </li>
                    <li>
                      • Tingkat kesulitan sesi berikutnya menyesuaikan hasil latihanmu.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl border border-white/80 bg-gradient-to-br from-[#EAF5F5] via-white/80 to-[#FFF6E5] p-5 shadow-[0_12px_34px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-2xl text-sm leading-6 text-[#496C77]">Pilih topik yang ingin kamu jelajahi, baca petunjuknya, lalu mulai menjawab dengan tenang. CARAKA akan menyesuaikan tantangan berikutnya berdasarkan hasil belajarmu.</p>
                  <button type="button" onClick={startQuiz} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-7 text-sm font-bold text-white shadow-lg shadow-[#0C3846]/15 transition hover:-translate-y-0.5 hover:bg-[#2A7387]">
                    Mulai kuis <i className="bi bi-arrow-right" aria-hidden="true" />
                  </button>
                </div>
                {setupError && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">{setupError}</p>}
              </div>
            </div>
          )}

          {/* ==================================================
              HALAMAN PENGERJAAN KUIS
          ================================================== */}

          {phase === "playing" && currentQuestion && (
            <div className="mt-8">

              {/* NOMOR SOAL DAN KESULITAN */}
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#2A7387]">
                  Pertanyaan {questionNumber} dari {sessionTotal}
                </span>

                <span className="rounded-full bg-[#F1F7F9] px-3 py-1.5 text-xs font-semibold text-[#65828B]">
                  {currentQuestion.difficulty}
                </span>
              </div>

              {/* PROGRES */}
              <div
                className="h-2 overflow-hidden rounded-full bg-[#E4F4F8]"
                role="progressbar"
                aria-label="Progres pengerjaan"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-[#2A7387] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-2 text-right text-xs text-[#65828B]">
                {progress}% selesai
              </p>

              {/* INFORMASI KATEGORI */}
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#E4F4F8] px-3 py-1.5 text-xs font-semibold text-[#2A7387]">
                  {currentQuestion.category}
                </span>

                <span className="rounded-full bg-[#F1F7F9] px-3 py-1.5 text-xs font-medium text-[#65828B]">
                  {currentQuestion.topic}
                </span>
              </div>

              {/* STIMULUS */}
              {currentQuestion.stimulus && (
                <div className="mt-5 rounded-2xl bg-[#F7FBFC] p-5">
                  <p className="mb-2 text-xs font-bold tracking-wide text-[#2A7387]">
                    BACA DAN AMATI
                  </p>

                  <p className="whitespace-pre-line text-sm leading-7 text-[#496C77]">
                    {currentQuestion.stimulus}
                  </p>
                </div>
              )}

              {/* PERTANYAAN */}
              <h2 className="mt-6 text-lg leading-8 font-bold text-[#0C3846] sm:text-xl">
                {currentQuestion.question}
              </h2>

              {/* PERBAIKAN: Tiga bentuk soal mengikuti format latihan resmi. */}
              <div className="mt-5">
                <p className="mb-3 text-xs font-semibold text-[#65828B]">
                  {currentQuestion.question_type === "multiple_select"
                    ? "PILIHAN GANDA KOMPLEKS · PILIH SEMUA JAWABAN YANG BENAR"
                    : currentQuestion.question_type === "true_false"
                      ? "PILIHAN GANDA KATEGORI · TENTUKAN BENAR ATAU SALAH"
                      : "PILIHAN GANDA · PILIH SATU JAWABAN"}
                </p>

                {(currentQuestion.question_type ?? "single_select") !== "true_false" ? (
                  <div className="space-y-3">
                    {(Object.entries(currentQuestion.options ?? {}) as [OptionKey, string][]).map(([key, value]) => {
                      const isMultiple = currentQuestion.question_type === "multiple_select";
                      const isSelected = isMultiple
                        ? selectedOptions.includes(key)
                        : selectedOption === key;
                      const isCorrect = isMultiple
                        ? (currentQuestion.correct_answers ?? []).includes(key)
                        : currentQuestion.answer === key;

                      let optionStyle =
                        "border-[#DCEBF0] bg-white hover:border-[#9FD3E3]";

                      if (!isChecked && isSelected) {
                        optionStyle = "border-[#2A7387] bg-[#E4F4F8]";
                      }

                      if (isChecked && isCorrect) {
                        optionStyle = "border-green-500 bg-green-50";
                      } else if (isChecked && isSelected && !isCorrect) {
                        optionStyle = "border-red-300 bg-red-50";
                      }

                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={isChecked}
                          onClick={() => {
                            if (isMultiple) {
                              setSelectedOptions((previous) =>
                                previous.includes(key)
                                  ? previous.filter((item) => item !== key)
                                  : [...previous, key],
                              );
                            } else {
                              setSelectedOption(key);
                            }
                          }}
                          aria-pressed={isSelected}
                          className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${optionStyle}`}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F7F9] text-sm font-bold text-[#2A7387]">
                            {isMultiple ? (isSelected ? "✓" : "□") : key}
                          </span>

                          <span className="flex-1 text-sm leading-6 text-[#173B46]">
                            {value}
                          </span>

                          {isChecked && isCorrect && (
                            <i className="bi bi-check-circle-fill text-green-600" aria-label="Jawaban benar" />
                          )}

                          {isChecked && isSelected && !isCorrect && (
                            <i className="bi bi-x-circle-fill text-red-500" aria-label="Jawaban belum tepat" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(currentQuestion.statements ?? []).map((statement, index) => {
                      const selected = statementAnswers[index];
                      const isCorrect = selected === statement.answer;

                      return (
                        <div key={`${currentQuestion.id}-statement-${index}`} className="rounded-2xl border border-[#DCEBF0] p-4">
                          <p className="text-sm leading-6 text-[#173B46]">
                            <strong className="mr-2 text-[#2A7387]">{index + 1}.</strong>
                            {statement.text}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {[true, false].map((value) => {
                              const active = selected === value;
                              const correctChoice = statement.answer === value;
                              let style = "border-[#DCEBF0] bg-white text-[#496C77]";

                              if (!isChecked && active) {
                                style = "border-[#2A7387] bg-[#E4F4F8] text-[#0C3846]";
                              } else if (isChecked && correctChoice) {
                                style = "border-green-500 bg-green-50 text-green-800";
                              } else if (isChecked && active && !correctChoice) {
                                style = "border-red-300 bg-red-50 text-red-700";
                              }

                              return (
                                <button
                                  key={String(value)}
                                  type="button"
                                  disabled={isChecked}
                                  onClick={() =>
                                    setStatementAnswers((previous) => ({
                                      ...previous,
                                      [index]: value,
                                    }))
                                  }
                                  aria-pressed={active}
                                  className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${style}`}
                                >
                                  {value ? "Benar" : "Salah"}
                                </button>
                              );
                            })}
                          </div>

                          {isChecked && !isCorrect && (
                            <p className="mt-2 text-xs font-semibold text-red-700">
                              Jawaban yang tepat: {statement.answer ? "Benar" : "Salah"}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* PEMBAHASAN */}
              {isChecked && (
                <div className="mt-5 rounded-2xl bg-[#F1F7F9] p-5">
                  <p className="font-bold text-[#0C3846]">
                    {answers[answers.length - 1]?.isCorrect
                      ? "Jawabanmu benar!"
                      : "Belum tepat. Mari pelajari pembahasannya."}
                  </p>

                  {!answers[answers.length - 1]?.isCorrect && (
                    <p className="mt-2 text-sm leading-6 text-[#496C77]">
                      <strong>Periksa kembali jawaban yang tepat:</strong>{" "}
                      {answers[answers.length - 1]?.correctText}
                    </p>
                  )}

                  <p className="mt-3 text-sm leading-7 text-[#65828B]">
                    {currentQuestion.explanation}
                  </p>

                  <p className="mt-3 text-sm leading-6 text-[#65828B]">
                    Teruskan belajarmu! Hasil seluruh sesi akan membantu
                    menyiapkan latihan berikutnya.
                  </p>
                </div>
              )}

              {/* TOMBOL PERIKSA DAN LANJUT */}
              <div className="mt-7 flex justify-end">
                {!isChecked ? (
                  <button
                    type="button"
                    onClick={checkAnswer}
                    disabled={
                      (currentQuestion.question_type ?? "single_select") === "single_select"
                        ? selectedOption === null
                        : currentQuestion.question_type === "multiple_select"
                          ? selectedOptions.length === 0
                          : (currentQuestion.statements ?? []).length === 0 ||
                            (currentQuestion.statements ?? []).some(
                              (_, index) => statementAnswers[index] === undefined,
                            )
                    }
                    className="rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Periksa jawaban
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2A7387]"
                  >
                    {questionNumber === sessionTotal
                      ? "Lihat hasil"
                      : "Pertanyaan berikutnya"}

                    <i
                      className="bi bi-arrow-right"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ==================================================
              HALAMAN HASIL
          ================================================== */}

          {phase === "result" && (
            <div className="mt-8">

              {/* SKOR KESELURUHAN */}       
              <div className="rounded-3xl bg-[#F1F7F9] p-6 text-center sm:p-9">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white">
                  <i
                    className="bi bi-trophy text-3xl text-[#94651B]"
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-5 text-xs font-bold tracking-wide text-[#2A7387]">
                  SESI KNOWLEDGE SELESAI
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-[#0C3846] sm:text-4xl">
                  {development.label}
                </h2>

                <h3 className="mt-3 text-lg font-bold text-[#0C3846]">
                  Perjalanan belajarmu terus berkembang
                </h3>

                <p className="mx-auto mt-2 max-w-xl text-base leading-7 text-[#65828B] sm:text-lg">
                  {development.description}
                </p>
              </div>


              {/* PERBAIKAN: Peringatan penyimpanan riwayat. */}
              {historySaveWarning && (
                <p
                  role="alert"
                  className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800"
                >
                  Skor berhasil dihitung, tetapi riwayat belum berhasil
                  disimpan pada browser ini.
                </p>
              )}

              {/* HASIL SETIAP KATEGORI */}
              <div className="mt-8">
                <h3 className="text-lg font-bold text-[#0C3846]">
                  Perjalanan belajarmu
                </h3>

                {categoryResults.length > 0 ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {categoryResults.map((item) => {
                      // PERBAIKAN: Ikon dibedakan berdasarkan kategori.
                      const categoryIcon: Record<CategoryKey, string> = {
                        UMUM: "bi-globe2",
                        SAINS: "bi-flask",
                        SEJARAH: "bi-clock-history",
                        NUMERASI: "bi-calculator",
                        LITERASI: "bi-book",
                      };

                      // PERBAIKAN: Pesan singkat mengikuti persentase kategori.
                      const feedback =
                        item.percentage >= 80
                          ? "Hebat! Kamu memahami topik ini dengan baik."
                          : item.percentage >= 60
                            ? "Bagus! Pemahamanmu terus berkembang."
                            : "Yuk, pelajari lagi. Masih banyak hal menarik!";

                      // PERBAIKAN: Warna indikator mengikuti hasil kategori.
                      const progressColor =
                        item.percentage >= 80
                          ? "bg-[#26936A]"
                          : item.percentage >= 60
                            ? "bg-[#2A7387]"
                            : "bg-[#D49A3B]";

                      const feedbackColor =
                        item.percentage >= 80
                          ? "text-[#26936A]"
                          : item.percentage >= 60
                            ? "text-[#2A7387]"
                            : "text-[#A87520]";

                      return (
                        <div
                          key={item.key}
                          className="rounded-2xl border border-[#DCEBF0] bg-white p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F4F8]">
                                <i
                                  className={`bi ${categoryIcon[item.key]} text-xl text-[#2A7387]`}
                                  aria-hidden="true"
                                />
                              </div>

                              <p className="text-sm font-bold text-[#0C3846]">
                                {item.name}
                              </p>
                            </div>

                            <span className="text-xs font-bold text-[#0C3846]">
                              {getDevelopmentLevel(item.percentage).label}
                            </span>
                          </div>

                          <div
                            className="mt-4 h-2 overflow-hidden rounded-full bg-[#E4F4F8]"
                            role="progressbar"
                            aria-label={`Hasil kategori ${item.name}`}
                            aria-valuenow={item.percentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>

                          <p className={`mt-3 text-xs leading-5 ${feedbackColor}`}>
                            {feedback}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#65828B]">
                    Belum ada hasil kategori.
                  </p>
                )}
              </div>


              {/* REKOMENDASI LATIHAN */}
              <div className="mt-6 rounded-2xl bg-[#EAF5F7] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
                    <i
                      className="bi bi-compass text-xl text-[#2A7387]"
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#65828B]">
                      TANTANGAN BERIKUTNYA
                    </p>

                    <h3 className="mt-1 font-bold text-[#0C3846]">
                      {weakestCategory
                        ? `Yuk, jelajahi ${weakestCategory.name} lagi!`
                        : "Yuk, temukan hal baru!"}
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-[#65828B]">
                  {weakestCategory && weakestCategory.percentage >= 80
                    ? "Kamu sudah menunjukkan pemahaman yang baik. Siap mencoba tantangan berikutnya?"
                    : "Masih banyak hal menarik untuk ditemukan. Ayo terus belajar dan eksplorasi!"}
                </p>
              </div>


              {/* PERUBAHAN: siswa dapat meninjau jawaban benar, keliru, dan penjelasannya. */}
              <details className="mt-6 overflow-hidden rounded-2xl border border-[#DCEBF0] bg-white/85 shadow-[0_12px_34px_rgba(12,56,70,0.05)] backdrop-blur-xl">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-[#0C3846] [&::-webkit-details-marker]:hidden">
                  <span>Lihat pembahasan jawabanmu ({answers.length} soal)</span>
                  <i className="bi bi-chevron-down text-[#65828B]" aria-hidden="true" />
                </summary>
                <div className="divide-y divide-[#EAF1F3] border-t border-[#EAF1F3]">
                  {answers.map((answer, index) => (
                    <article key={`${answer.questionId}-${index}`} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#2A7387]">Soal {index + 1} · {answer.category}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${answer.isCorrect ? "bg-[#EAF5F0] text-[#286447]" : "bg-[#FFF3E8] text-[#9A6427]"}`}>
                          {answer.isCorrect ? "Jawaban tepat" : "Perlu dipelajari"}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold leading-6 text-[#0C3846]">{answer.question}</h3>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-[#F7FBFC] p-3">
                          <p className="text-[11px] font-bold text-[#65828B]">Jawabanmu</p>
                          <p className="mt-1 text-sm leading-6 text-[#365965]">{answer.selectedText || "Belum ada jawaban."}</p>
                        </div>
                        <div className="rounded-xl bg-[#F0F8F4] p-3">
                          <p className="text-[11px] font-bold text-[#286447]">Jawaban yang tepat</p>
                          <p className="mt-1 text-sm leading-6 text-[#365965]">{answer.correctText}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-[#65828B]">{answer.explanation}</p>
                    </article>
                  ))}
                </div>
              </details>

              {/* TOMBOL AKHIR */}
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2A7387]"
                >
                  Coba lagi
                </button>

                <Link
                  href="/dashboard/aktivitas"
                  className="rounded-xl border border-[#DCEBF0] bg-white px-6 py-3 text-sm font-semibold text-[#0C3846] transition hover:border-[#9FD3E3]"
                >
                  Pilih aktivitas lain
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-[#DCEBF0] px-5 py-6 text-center text-sm text-[#65828B]">
        © 2026 CARAKA. Ruang belajar kreatif.
      </footer>
    </main>
  );
}
