"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, RefCallback } from "react";
import SiteHeader from "@/components/SiteHeader";
import {
  SELF_EXPRESSION_SCENARIOS,
  getSelfExpressionAgeBand,
} from "@/data/selfExpressionScenarios";
import { saveActivityHistory } from "@/lib/activityStorage";
import {
  analyzeSelfExpressionResponse,
  chooseSelfExpressionScenario,
  evaluateSelfExpressionResponse,
  loadSelfExpressionProfile,
  saveSelfExpressionProfile,
  saveSelfExpressionSession,
  shouldShowSelfExpressionHelp,
  updateSelfExpressionProfile,
} from "@/lib/selfExpressionAdaptation";
import type {
  SelfExpressionAgeBand,
  SelfExpressionFinishReason,
  SelfExpressionGrade,
  SelfExpressionInputMode,
  SelfExpressionScenario,
  SelfExpressionSessionRecord,
  SelfExpressionVisualCategory,
} from "@/lib/selfExpressionTypes";
import { useSpeechToText } from "@/lib/useSpeechToText";
// PERUBAHAN: komponen pengaturan kamera dan dokumentasi.
import SessionMediaPanel from "@/components/SessionMediaPanel";

// PERUBAHAN: hook pengelola kamera dan MediaRecorder.
import { useSessionMedia } from "@/lib/useSessionMedia";
import { useStudentProfile } from "@/components/StudentProfileProvider"; // PERUBAHAN: kelas dan data adaptasi mengikuti akun aktif.

import FacialExpressionPanel from "@/components/FacialExpressionPanel";
import { useFacialExpressionRecognition } from "@/lib/useFacialExpressionRecognition";
import {
  computeComplexityChange,
  syncLearningSession,
} from "@/lib/learningSessionsSync";

const TOTAL_SECONDS = 5 * 60;

// PERUBAHAN: ilustrasi ikon berdasarkan kategori situasi.
const SCENARIO_VISUALS: Record<
  SelfExpressionVisualCategory,
  {
    label: string;
    icon: string;
    backgroundClass: string;
    iconClass: string;
  }
> = {
  friendship: {
    label: "Pertemanan",
    icon: "bi-people-fill",
    backgroundClass: "bg-[#EAF4FF]",
    iconClass: "text-[#3179A7]",
  },
  school: {
    label: "Lingkungan sekolah",
    icon: "bi-mortarboard-fill",
    backgroundClass: "bg-[#E6F4F4]",
    iconClass: "text-[#2A7387]",
  },
  family: {
    label: "Keluarga",
    icon: "bi-house-fill",
    backgroundClass: "bg-[#FFF0E3]",
    iconClass: "text-[#A96E38]",
  },
  environment: {
    label: "Lingkungan",
    icon: "bi-tree-fill",
    backgroundClass: "bg-[#EAF5E7]",
    iconClass: "text-[#43824C]",
  },
  responsibility: {
    label: "Tanggung jawab",
    icon: "bi-clipboard-check",
    backgroundClass: "bg-[#FFF4D9]",
    iconClass: "text-[#94651B]",
  },
  cooperation: {
    label: "Kerja sama",
    icon: "bi-people",
    backgroundClass: "bg-[#E6F1F5]",
    iconClass: "text-[#2A7387]",
  },
  honesty: {
    label: "Kejujuran",
    icon: "bi-shield-check",
    backgroundClass: "bg-[#FDF6E9]",
    iconClass: "text-[#94651B]",
  },
  digital: {
    label: "Dunia digital",
    icon: "bi-phone-fill",
    backgroundClass: "bg-[#E7F0FF]",
    iconClass: "text-[#426EB0]",
  },
  safety: {
    label: "Keselamatan",
    icon: "bi-shield-exclamation",
    backgroundClass: "bg-[#FFECEC]",
    iconClass: "text-[#B85252]",
  },
  community: {
    label: "Lingkungan masyarakat",
    icon: "bi-building",
    backgroundClass: "bg-[#E9F4EF]",
    iconClass: "text-[#43816A]",
  },
};

function appendUniqueMode(
  current: SelfExpressionInputMode[],
  next: SelfExpressionInputMode,
): SelfExpressionInputMode[] {
  return current.includes(next) ? current : [...current, next];
}

export default function SelfExpressionPlayer() {
  // PERUBAHAN: kelas berasal dari profil, bukan pilihan opsional di setiap sesi.
  const { grade: profileGrade, userId } = useStudentProfile();
  const grade = profileGrade as SelfExpressionGrade;
  const [responseError, setResponseError] = useState("");
  const [emptyTimeout, setEmptyTimeout] = useState(false);
  const [scenario, setScenario] = useState<SelfExpressionScenario | null>(null);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [inputMode, setInputMode] =
    useState<SelfExpressionInputMode>("writing");
  const [inputModes, setInputModes] = useState<SelfExpressionInputMode[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [helpShown, setHelpShown] = useState(false);
  const [helpCount, setHelpCount] = useState(0);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [sessionRecord, setSessionRecord] =
    useState<SelfExpressionSessionRecord | null>(null);
  const [saveWarning, setSaveWarning] = useState(false);
  // PERUBAHAN: persetujuan analisis visual harus diaktifkan secara terpisah.
  const [facialAnalysisEnabled, setFacialAnalysisEnabled] = useState(false);

  // PERUBAHAN: menyimpan referensi elemen video untuk proses FER.
  const [facialVideoElement, setFacialVideoElement] =
    useState<HTMLVideoElement | null>(null);

  // PERUBAHAN: state dan fungsi pengelolaan media untuk Self-Expression.
  const {
    cameraEnabled,
    videoDocumentationEnabled,
    cameraActive,
    isRecording,
    isPreparingMedia,
    recordingUrl,
    recordingReady,
    recordingFileName,
    mediaError,
    videoRef,
    setCameraEnabled,
    setVideoDocumentationEnabled,
    startSessionMedia,
    stopSessionMedia,
    clearRecording,
  } = useSessionMedia();

  // PERUBAHAN: satu elemen video digunakan bersama oleh kamera dan FER.
  const combinedVideoRef = useCallback<RefCallback<HTMLVideoElement>>(
    (element) => {
      videoRef(element);
      setFacialVideoElement(element);
    },
    [videoRef],
  );

  // PERUBAHAN: mematikan persetujuan FER ketika kamera dinonaktifkan.
  const handleCameraEnabledChange = useCallback(
    (enabled: boolean) => {
      setCameraEnabled(enabled);

      if (!enabled) {
        setFacialAnalysisEnabled(false);
      }
    },
    [setCameraEnabled],
  );

  const finishedRef = useRef(false);
  const ageBand: SelfExpressionAgeBand = getSelfExpressionAgeBand(grade);
  const isLowerGrade = grade <= 4;
  const responseWordCount = responseText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const timerProgress = Math.min(100, (elapsedSeconds / TOTAL_SECONDS) * 100);

  // PERUBAHAN: memilih ilustrasi sesuai kategori skenario.
const scenarioVisual = scenario?.visualCategory
  ? SCENARIO_VISUALS[scenario.visualCategory]
  : SCENARIO_VISUALS.school;

// PERUBAHAN: menampilkan waktu tersisa secara aktual.
const remainingSeconds = Math.max(0, TOTAL_SECONDS - elapsedSeconds);
const remainingTimeLabel = `${Math.floor(remainingSeconds / 60)}:${String(
  remainingSeconds % 60,
).padStart(2, "0")}`;

  const liveIndicators = useMemo(
    () =>
      scenario ? analyzeSelfExpressionResponse(responseText, scenario) : null,
    [responseText, scenario],
  );

  const {
    isListening,
    interimTranscript,
    statusMessage: speechStatusMessage,
    errorMessage: speechErrorMessage,
    startRecording,
    stopRecording,
    resetMessages: resetSpeechMessages,

    // PERUBAHAN: metadata transkrip dengan waktu relatif terhadap sesi.
    transcriptSegments,
  } = useSpeechToText({
    value: responseText,
    onChange: setResponseText,
    maxLength: 3000,

    // PERUBAHAN: sinkronisasi waktu STT dengan waktu mulai Self-Expression.
    sessionStartedAt: startedAt,

    onFinalTranscript: () => {
      setInputModes((previous) =>
        appendUniqueMode(previous, "speech-to-text"),
      );
    },
    onFallbackToText: () => {
      setInputMode("writing");
    },
  });

  // PERUBAHAN: FER hanya aktif jika pengguna menyetujui analisis,
  // kamera aktif, aktivitas berjalan, dan elemen video tersedia.
  const {
    isLoading: isFacialAnalysisLoading,
    faceDetected: facialFaceDetected,
    latestPrediction: latestFacialPrediction,
    observations: facialObservations,
    error: facialAnalysisError,
    clearObservations: clearFacialObservations,
  } = useFacialExpressionRecognition({
    enabled:
      facialAnalysisEnabled &&
      cameraActive &&
      started &&
      !finished,
    video: facialVideoElement,
    sessionStartedAt: startedAt,
    intervalMs: 1000,
  });

  const finishSession = useCallback(
    (finishReason: SelfExpressionFinishReason) => {
      if (!scenario || !startedAt || finishedRef.current) return;

      const cleanResponse = responseText.trim();

      // PERUBAHAN: jawaban kosong tidak boleh dianggap sebagai sesi berhasil.
      if (!cleanResponse) {
        setResponseError("Tuliskan atau sampaikan jawabanmu sebelum menyelesaikan aktivitas.");

        // PERUBAHAN: jika waktu habis, tutup sesi tanpa menyimpan hasil belajar.
        if (finishReason === "timer") {
          finishedRef.current = true;
          stopRecording();
          stopSessionMedia();
          setEmptyTimeout(true);
          setStarted(false);
          setFinished(true);
        }

        return;
      }

      finishedRef.current = true;
      stopRecording();
      stopSessionMedia();

      const completedAt = new Date();
      const elapsedFromStart = Math.floor(
        (completedAt.getTime() - new Date(startedAt).getTime()) / 1000,
      );

      const durationSeconds = Math.max(
        0,
        Math.min(TOTAL_SECONDS, elapsedFromStart || elapsedSeconds),
      );

      const indicators = analyzeSelfExpressionResponse(cleanResponse, scenario);

      // PERUBAHAN: evaluasi berdasarkan panduan khusus skenario.
      const evaluation = evaluateSelfExpressionResponse(
        cleanResponse,
        scenario,
        indicators,
      );

      const currentProfile = loadSelfExpressionProfile(ageBand, grade, userId); // PERUBAHAN: profil adaptasi spesifik kelas.

      // PERUBAHAN: hanya respons konstruktif yang boleh memenuhi
      // seluruh tiga dimensi untuk menaikkan kompleksitas.
      // Respons berbahaya tidak digunakan sebagai dasar penilaian kemampuan.

      const updatedProfile = updateSelfExpressionProfile(
        currentProfile,
        indicators,
        scenario.id,
        evaluation.status,
      );

      const session: SelfExpressionSessionRecord = {
        schemaVersion: 1,
        sessionId:
          typeof window !== "undefined" && window.crypto?.randomUUID
            ? window.crypto.randomUUID()
            : `self-expression-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        activity: "self-expression",
        grade,
        ageBand,
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        complexityUsed: scenario.complexity,
        responseText: cleanResponse,
        inputModes,
        startedAt,
        completedAt: completedAt.toISOString(),
        durationSeconds,
        assistanceCount: helpCount,
        assistanceShown: helpShown ? ["guidance-prompts"] : [],
        finishReason,
        indicators,
        evaluation, // PERUBAHAN: hasil evaluasi ikut disimpan.
      };

      const sessionSaved = saveSelfExpressionSession(session, userId);
      const profileSaved = saveSelfExpressionProfile(updatedProfile, userId);

      // PERUBAHAN: riwayat utama menyimpan durasi, kelas, kompleksitas, dan evaluasi.
      const historySaved = saveActivityHistory({
        activity: "self-expression",
        completedAt: session.completedAt,
        totalItems: 1,
        grade,
        durationSeconds,
        category: scenario.visualCategory ?? "Situasi sehari-hari",
        complexityUsed: scenario.complexity,
        evaluationStatus: evaluation.status,

        // Ringkasan indikator tidak menggantikan pesan umpan balik evaluasi.
        analysisSummary:
          `${indicators.completedDimensionsCount} dari 3 dimensi respons teridentifikasi. ` +
          `${indicators.scenarioRelevanceCount} istilah terkait situasi ditemukan.`,

        analysisIndicators: [
          {
            label: "Perasaan atau pendapat",
            value:
              indicators.hasFeelingExpression || indicators.hasOpinionExpression
                ? "Teridentifikasi"
                : "Belum teridentifikasi",
          },
          {
            label: "Pilihan tindakan",
            value: indicators.hasActionChoice
              ? "Teridentifikasi"
              : "Belum teridentifikasi",
          },
          {
            label: "Alasan",
            value: indicators.hasReason
              ? "Teridentifikasi"
              : "Belum teridentifikasi",
          },
          {
            label: "Keterkaitan dengan situasi",
            value: indicators.scenarioRelevanceCount,
          },
        ],

        responses: [
          {
            label: `Skenario: ${scenario.title}`,
            prompt: `${scenario.situation}\n\n${scenario.questions.join(" ")}`,
            response: cleanResponse,
            explanation: evaluation.message,
          },
        ],
      }, userId);

      setSessionRecord(session);

      // Sinkronkan ringkasan indikator ke Supabase tanpa teks jawaban mentah, rekaman kamera/audio, maupun prediksi FER.
      const complexityChange = computeComplexityChange(
        currentProfile.complexity,
        updatedProfile.complexity,
      );
      const selfExpressionRuleId =
        complexityChange === "increased"
          ? "INCREASE_SCENARIO_COMPLEXITY"
          : complexityChange === "decreased"
            ? "SIMPLIFY_AFTER_REPEATED_INCOMPLETE"
            : "MAINTAIN_SCENARIO_COMPLEXITY";

      const selfExpressionReason =
        selfExpressionRuleId === "INCREASE_SCENARIO_COMPLEXITY"
          ? `Respons konstruktif mencakup ${indicators.completedDimensionsCount}/3 dimensi dan relevan dengan situasi; kompleksitas dinaikkan ke ${updatedProfile.complexity}.`
          : selfExpressionRuleId === "SIMPLIFY_AFTER_REPEATED_INCOMPLETE"
            ? `Respons belum lengkap pada dua sesi berturut-turut; kompleksitas diturunkan ke ${updatedProfile.complexity}.`
            : `Kompleksitas skenario dipertahankan pada ${updatedProfile.complexity} (status: ${evaluation.status}).`;

      void syncLearningSession(
        {
          clientSessionId: session.sessionId,
          activityType: "self-expression",
          grade,
          completedAt: session.completedAt,
          durationSeconds,
          category: scenario.visualCategory ?? "Situasi sehari-hari",
          difficultyBefore: currentProfile.complexity,
          difficultyAfter: updatedProfile.complexity,
          difficultyChange: complexityChange,
          totalItems: 3,
          correctCount: indicators.completedDimensionsCount,
          accuracy: null,
          indicators: {
            scenarioId: scenario.id,
            scenarioTitle: scenario.title,
            visualCategory: scenario.visualCategory ?? null,
            ageBand,
            sessionComplexity: scenario.complexity,
            hasFeelingExpression: indicators.hasFeelingExpression,
            hasOpinionExpression: indicators.hasOpinionExpression,
            hasActionChoice: indicators.hasActionChoice,
            hasReason: indicators.hasReason,
            completedDimensionsCount: indicators.completedDimensionsCount,
            scenarioRelevanceCount: indicators.scenarioRelevanceCount,
            wordCount: indicators.wordCount,
            isIncompleteResponse: indicators.isIncompleteResponse,
            evaluationStatus: evaluation.status,
            matchedActionTermsCount: evaluation.matchedActionTerms.length,
            assistanceCount: helpCount,
            inputModes,
            finishReason,
          },
          adaptiveRecommendation: {
            ruleId: selfExpressionRuleId,
            previousComplexity: currentProfile.complexity,
            nextComplexity: updatedProfile.complexity,
            lowIndicatorStreak: updatedProfile.lowIndicatorStreak,
            message: selfExpressionReason,
          },
        },
        userId,
      );

      setSaveWarning(!sessionSaved || !profileSaved || !historySaved);
      setResponseError("");
      setEmptyTimeout(false);
      setFinished(true);
    },
    [
      ageBand,
      elapsedSeconds,
      grade,
      helpCount,
      helpShown,
      inputModes,
      responseText,
      scenario,
      startedAt,
      stopRecording,
      stopSessionMedia,
      userId, // PERUBAHAN: callback menyimpan data pada namespace akun aktif.
    ],
  );

  // PERUBAHAN: menjaga callback timer tetap menggunakan state terbaru.
  const finishSessionRef = useRef(finishSession);

  useEffect(() => {
    finishSessionRef.current = finishSession;
  }, [finishSession]);


  // Timer berbasis waktu mulai agar tetap akurat ketika tab tidak aktif.
  useEffect(() => {
    if (!started || finished || !startedAt) return;

    const updateElapsedTime = () => {
      const elapsed = Math.floor(
        (Date.now() - new Date(startedAt).getTime()) / 1000,
      );

      const safeElapsed = Math.max(0, Math.min(TOTAL_SECONDS, elapsed));

      setElapsedSeconds(safeElapsed);

      // PERUBAHAN: penyelesaian sesi dipanggil dari callback interval.
      if (elapsed >= TOTAL_SECONDS) {
        finishSessionRef.current("timer");
      }
    };

    const timerId = window.setInterval(updateElapsedTime, 1000);

    return () => window.clearInterval(timerId);
  }, [finished, started, startedAt]);

  // Tampilkan pertanyaan pemandu secara adaptif bila respons belum memadai setelah 90 detik.
  useEffect(() => {
    if (!started || finished || helpShown || !scenario) return;
    if (!shouldShowSelfExpressionHelp(elapsedSeconds, responseText, scenario)) {
      return;
    }

    const helpTimer = window.setTimeout(() => {
      setHelpShown(true);
      setHelpCount((previous) => previous + 1);
    }, 0);

    return () => window.clearTimeout(helpTimer);
  }, [elapsedSeconds, finished, helpShown, responseText, scenario, started]);

  function startSession() {
    const profile = loadSelfExpressionProfile(ageBand, grade, userId); // PERUBAHAN: gunakan profil kelas yang dipilih.
    const selectedScenario = chooseSelfExpressionScenario(
      SELF_EXPRESSION_SCENARIOS,
      profile,
      grade,
    );

    if (!selectedScenario) return;

    finishedRef.current = false;
    setScenario(selectedScenario);
    setStartedAt(new Date().toISOString());
    setElapsedSeconds(0);
    setResponseText("");
    setInputMode("writing");
    setInputModes([]);
    resetSpeechMessages();
    clearFacialObservations();
    clearFacialObservations();
    setHelpShown(false);
    setHelpCount(0);
    setSessionRecord(null);
    setSaveWarning(false);
    setResponseError("");
    setEmptyTimeout(false);
    setFinished(false);
    setStarted(true);
  }

  // PERUBAHAN: meminta izin media sebelum aktivitas dimulai.
  // Jika izin ditolak, aktivitas tetap dilanjutkan tanpa kamera.
  async function handleStartSession() {
    await startSessionMedia();
    startSession();
  }

  function handleTextChange(value: string) {
    setResponseText(value);

    // PERUBAHAN: hapus pesan validasi ketika siswa mulai menjawab.
    setResponseError("");

    if (value.trim()) {
      setInputModes((previous) => appendUniqueMode(previous, "writing"));
    }
  }

  function startSpeechToText() {
    const startedListening = startRecording();
    if (startedListening) {
      setInputMode("speech-to-text");
      setInputModes((previous) =>
        appendUniqueMode(previous, "speech-to-text"),
      );
    } else {
      setInputMode("writing");
    }
  }

  function chooseWritingMode() {
    stopRecording();
    setInputMode("writing");
    resetSpeechMessages();
  }

  function showGuidanceManually() {
    if (!helpShown) {
      setHelpShown(true);
      setHelpCount((previous) => previous + 1);
    }
  }

  function resetSession() {
    stopRecording();
    setScenario(null);
    setStarted(false);
    setFinished(false);
    setResponseText("");
    setInputMode("writing");
    setInputModes([]);
    resetSpeechMessages();
    setFacialAnalysisEnabled(false);
    setFacialVideoElement(null);
    setElapsedSeconds(0);
    setHelpShown(false);
    setHelpCount(0);
    setStartedAt(null);
    setSessionRecord(null);
    setSaveWarning(false);
    setResponseError("");
    setEmptyTimeout(false);
    stopSessionMedia();
    clearRecording(); 
    finishedRef.current = false;
  }

  return (
    <main className="min-h-screen bg-[#F7FAFB]">
      <SiteHeader />

      <section className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/aktivitas"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#4E6B75] transition hover:text-[#0C3846]"
          >
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Kembali ke aktivitas
          </Link>

          <div className="flex items-center gap-3 rounded-lg border border-[#D5E4E9] bg-white px-4 py-2">
            <span className="text-xs font-semibold text-[#0C3846]">Profil belajar: Kelas {grade}</span>
            <Link href="/profil?next=/aktivitas/self-expression" className="text-xs font-semibold text-[#2A7387] hover:underline">
              Ubah profil
            </Link>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#D5E4E9] bg-white p-6 sm:p-9">
          <header className="flex flex-col gap-3 border-b border-[#EBF4F7] pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#EBF4F7]">
                <i
                  className="bi bi-chat-square-text text-2xl text-[#2A7387]"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-[#2A7387] uppercase">
                  Aktivitas 03
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                  Self-Expression
                </h1>
              </div>
            </div>
            <p className="text-sm text-[#4E6B75]">
              Sampaikan pendapat, perasaan, pilihan tindakan, dan alasanmu.
            </p>
          </header>

          {!started && !finished && (
            <div className="mt-7 rounded-2xl bg-[#F7FBFC] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <i
                  className="bi bi-chat-heart text-2xl text-[#2A7387]"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-bold text-[#0C3846]">
                  {isLowerGrade
                    ? "Yuk, ceritakan pendapatmu!"
                    : "Sampaikan pendapat dan alasanmu."}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#65828B]">
                Kamu akan membaca satu situasi sehari-hari, lalu menjawab
                pertanyaan tentang perasaan, pilihan tindakan, dan alasanmu.
                Tidak ada jawaban benar atau salah untuk pendapatmu.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCEBF0] bg-white px-4 py-3">
                <span className="text-sm font-semibold text-[#0C3846]">Profil belajar: Kelas {grade}</span>
                <Link href="/profil?next=/aktivitas/self-expression" className="text-xs font-semibold text-[#2A7387] hover:underline">
                  Ubah profil
                </Link>
              </div>


              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DCEBF0] bg-white p-4">
                  <i
                    className="bi bi-journal-text text-xl text-[#2A7387]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-semibold text-[#0C3846]">
                    Satu situasi nyata
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#65828B]">
                    Ceritakan perasaan, tindakan, dan alasanmu.
                  </p>
                </div>
                <div className="rounded-xl border border-[#DCEBF0] bg-white p-4">
                  <i
                    className="bi bi-mic text-xl text-[#2A7387]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-semibold text-[#0C3846]">
                    Bicara atau menulis
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#65828B]">
                    Pilih cara yang paling nyaman untukmu.
                  </p>
                </div>
              </div>

              {/* PERUBAHAN: pilihan kamera dan dokumentasi sebelum sesi. */}
              <SessionMediaPanel
                phase="setup"
                cameraEnabled={cameraEnabled}
                videoDocumentationEnabled={videoDocumentationEnabled}
                cameraActive={cameraActive}
                isRecording={isRecording}
                isPreparingMedia={isPreparingMedia}
                recordingUrl={recordingUrl}
                recordingReady={recordingReady}
                recordingFileName={recordingFileName}
                mediaError={mediaError}
                videoRef={combinedVideoRef}
                onCameraEnabledChange={handleCameraEnabledChange}
                onVideoDocumentationChange={setVideoDocumentationEnabled}
                onStopMedia={stopSessionMedia}
                onClearRecording={clearRecording}
              />

              {/* PERUBAHAN: persetujuan analisis ekspresi terpisah dari izin kamera. */}
              <div className="mt-4 rounded-xl border border-[#DCEBF0] bg-white p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={facialAnalysisEnabled}
                    disabled={!cameraEnabled}
                    onChange={(event) =>
                      setFacialAnalysisEnabled(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-[#2A7387] disabled:cursor-not-allowed"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#173B46]">
                      Aktifkan analisis ekspresi visual
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-[#65828B]">
                      CARAKA menganalisis pola ekspresi melalui kamera selama aktivitas.
                      Fitur ini opsional dan tidak menentukan nilai maupun tingkat
                      kesulitan pembelajaran.
                    </span>
                  </span>
                </label>

                {!cameraEnabled && (
                  <p className="mt-2 text-xs text-[#8199A1]">
                    Aktifkan kamera terlebih dahulu untuk menggunakan analisis visual.
                  </p>
                )}

                <p className="mt-2 text-xs leading-5 text-[#8199A1]">
                  Frame diproses sementara di perangkat dan tidak disimpan sebagai foto
                  atau video tambahan. Persetujuan orang tua atau wali tetap diperlukan
                  sebelum penggunaan oleh siswa.
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartSession} // PERUBAHAN: akses media diminta setelah tindakan pengguna.
                disabled={isPreparingMedia} // PERUBAHAN: mencegah pemanggilan ganda.
                className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-6 py-3 text-base font-bold text-white transition hover:bg-[#2A7387] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isPreparingMedia ? "Menyiapkan perangkat..." : "Mulai aktivitas"}
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
            </div>
          )}

          {started && !finished && scenario && (
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0C3846]">
                  Pendapat dan alasan pribadi
                </p>
                <span
                  className="rounded-full bg-[#F1F7F9] px-3 py-1.5 text-xs font-semibold text-[#65828B]"
                  aria-live="off"
                >
                  Sisa waktu {remainingTimeLabel}
                </span>
              </div>

              {/* PERUBAHAN: kartu situasi menggunakan ilustrasi berdasarkan kategori. */}
              <div className="mt-4 overflow-hidden rounded-3xl border border-[#DCEBF0] bg-white">
                <div className="grid gap-5 p-5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center sm:p-6">
                  <div
                    className={`flex aspect-square items-center justify-center rounded-3xl ${scenarioVisual.backgroundClass}`}
                    aria-hidden="true"
                  >
                    <i
                      className={`bi ${scenarioVisual.icon} text-6xl ${scenarioVisual.iconClass}`}
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-wide text-[#2A7387]">
                      {scenarioVisual.label.toUpperCase()}
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-[#0C3846] sm:text-2xl">
                      {scenario.title}
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-[#655638] sm:text-base">
                      {scenario.situation}
                    </p>
                  </div>
                </div>
              </div>

              {/* PERUBAHAN: pratinjau kamera dan status perekaman selama sesi. */}
              <SessionMediaPanel
                phase="active"
                cameraEnabled={cameraEnabled}
                videoDocumentationEnabled={videoDocumentationEnabled}
                cameraActive={cameraActive}
                isRecording={isRecording}
                isPreparingMedia={isPreparingMedia}
                recordingUrl={recordingUrl}
                recordingReady={recordingReady}
                recordingFileName={recordingFileName}
                mediaError={mediaError}
                videoRef={combinedVideoRef}
                onCameraEnabledChange={handleCameraEnabledChange}
                onVideoDocumentationChange={setVideoDocumentationEnabled}
                onStopMedia={stopSessionMedia}
                onClearRecording={clearRecording}
              />

              {/* PERUBAHAN: hasil prediksi FER selama sesi aktif. */}
              <FacialExpressionPanel
                enabled={facialAnalysisEnabled}
                cameraActive={cameraActive}
                isLoading={isFacialAnalysisLoading}
                faceDetected={facialFaceDetected}
                latestPrediction={latestFacialPrediction}
                observationsCount={facialObservations.length}
                speechSegmentCount={transcriptSegments.length}
                error={facialAnalysisError}
              />

              {/* Timer progress santai */}
              <div className="mt-5 rounded-xl bg-[#F7FBFC] p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#65828B]">
                  <span className="flex items-center gap-2">
                    <i
                      className="bi bi-hourglass-split text-[#2A7387]"
                      aria-hidden="true"
                    />
                    Waktu menyampaikan
                  </span>
                  <span>
                    {Math.max(0, TOTAL_SECONDS - elapsedSeconds) > 0
                      ? "Sampaikan pendapatmu dengan tenang"
                      : "Sesi selesai"}
                  </span>
                </div>
                <div
                  className="h-3 overflow-hidden rounded-full bg-[#DCEBF0]"
                  role="progressbar"
                  aria-label="Waktu aktivitas yang telah digunakan"
                  aria-valuemin={0}
                  aria-valuemax={TOTAL_SECONDS}
                  aria-valuenow={elapsedSeconds}
                >
                  <div
                    className="h-full rounded-full bg-[#5AA6B8] transition-[width] duration-1000 ease-linear"
                    style={{ width: `${timerProgress}%` }}
                  />
                </div>
              </div>

              {/* Tiga pertanyaan opini sesuai konsep Self-Expression */}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {scenario.questions.map((question, index) => (
                  <div
                    key={question}
                    className="rounded-2xl border border-[#DCEBF0] bg-white p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF3D9] text-sm font-bold text-[#94651B]">
                        {index + 1}
                      </span>
                      <span className="text-xs font-semibold text-[#65828B]">
                        Pertanyaan
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold leading-6 text-[#173B46]">
                      {question}
                    </p>
                  </div>
                ))}
              </div>

              {!helpShown && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={showGuidanceManually}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#2A7387] transition hover:text-[#0C3846]"
                  >
                    <i className="bi bi-lightbulb" aria-hidden="true" />
                    Butuh pertanyaan pemandu?
                  </button>
                </div>
              )}

              {helpShown && (
                <div className="mt-4 rounded-2xl border border-[#DCEBF0] bg-[#FFF8E8] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#76551B]">
                    <i className="bi bi-lightbulb" aria-hidden="true" />
                    Pertanyaan pemandu
                  </div>
                  <ul className="mt-2 space-y-1.5 text-sm leading-6 text-[#655638]">
                    {scenario.guidancePrompts.map((prompt) => (
                      <li key={prompt}>• {prompt}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6">
                <h2 className="text-base font-bold text-[#0C3846]">
                  Sampaikan pendapatmu
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={chooseWritingMode}
                    aria-pressed={inputMode === "writing"}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      inputMode === "writing"
                        ? "border-[#2A7387] bg-[#E4F4F8] text-[#0C3846]"
                        : "border-[#DCEBF0] bg-white text-[#65828B]"
                    }`}
                  >
                    <i className="bi bi-pencil-square text-lg" aria-hidden="true" />
                    Menulis
                  </button>
                  <button
                    type="button"
                    onClick={isListening ? stopRecording : startSpeechToText}
                    aria-pressed={inputMode === "speech-to-text"}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      inputMode === "speech-to-text"
                        ? "border-[#2A7387] bg-[#E4F4F8] text-[#0C3846]"
                        : "border-[#DCEBF0] bg-white text-[#65828B]"
                    }`}
                  >
                    <i
                      className={`bi ${isListening ? "bi-mic-fill" : "bi-mic"} text-lg`}
                      aria-hidden="true"
                    />
                    {isListening ? "Berhenti bicara" : "Bicara"}
                  </button>
                </div>

                <label
                  htmlFor="self-expression-response"
                  className="mt-4 block text-sm font-semibold text-[#0C3846]"
                >
                  {inputMode === "speech-to-text"
                    ? "Hasil ucapanmu"
                    : "Tulis pendapat dan alasanmu di sini"}
                </label>
                <textarea
                  id="self-expression-response"
                  value={responseText}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                    handleTextChange(event.target.value)
                  }
                  maxLength={3000}
                  rows={6}
                  placeholder="Menurutku anak itu merasa..., aku akan..., karena..."
                  className="mt-2 min-h-36 w-full resize-y rounded-2xl border border-[#DCEBF0] bg-white p-4 text-base leading-7 text-[#173B46] outline-none placeholder:text-[#9AB0B7] focus:border-[#2A7387] focus:ring-2 focus:ring-[#E4F4F8]"
                />
                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#65828B]">
                  <span>
                    Tidak ada jawaban benar atau salah untuk pendapat pribadimu.
                  </span>
                  <span>{responseText.length}/3000</span>
                </div>

                {responseError && (
                  <p
                    className="mt-3 rounded-xl border border-[#F0D6AE] bg-[#FFF8E8] p-3 text-sm leading-6 text-[#76551B]"
                    role="alert"
                  >
                    {responseError}
                  </p>
                )}

                {/* PERUBAHAN: indikator disesuaikan dengan tiga dimensi adaptasi. */}
                {liveIndicators && responseWordCount > 0 && (
                  <div className="mt-4 rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#173B46]">
                        Kelengkapan jawaban
                      </p>

                      <p className="text-xs font-bold text-[#2A7387]">
                        {liveIndicators.completedDimensionsCount}/3 aspek
                      </p>
                    </div>

                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-[#DCEBF0]"
                      role="progressbar"
                      aria-label="Aspek respons yang sudah disampaikan"
                      aria-valuemin={0}
                      aria-valuemax={3}
                      aria-valuenow={liveIndicators.completedDimensionsCount}
                    >
                      <div
                        className="h-full rounded-full bg-[#5AA6B8] transition-[width] duration-300"
                        style={{
                          width: `${(liveIndicators.completedDimensionsCount / 3) * 100}%`,
                        }}
                      />
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {(
                        [
                          [
                            "Perasaan atau pendapat",
                            liveIndicators.hasFeelingExpression ||
                              liveIndicators.hasOpinionExpression,
                          ],
                          ["Pilihan tindakan", liveIndicators.hasActionChoice],
                          ["Alasan", liveIndicators.hasReason],
                        ] as const
                      ).map(([label, complete]) => (
                        <div
                          key={label}
                          className="flex items-center gap-2 rounded-xl bg-white p-3"
                        >
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                              complete ? "bg-[#438B63]" : "bg-[#C8D7DC]"
                            }`}
                            aria-hidden="true"
                          />

                          <span className="text-xs font-medium text-[#496C77]">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="mt-3 text-xs leading-5 text-[#8199A1]">
                  Ucapan diubah menjadi teks (Bahasa Indonesia). CARAKA tidak
                  menyimpan rekaman suara.
                </p>

                {interimTranscript && (
                  <p className="mt-3 rounded-xl bg-[#F1F7F9] p-3 text-sm leading-6 text-[#65828B]">
                    <strong>Transkripsi sementara:</strong>{" "}
                    {interimTranscript}
                  </p>
                )}

                {speechStatusMessage && (
                  <p
                    className="mt-3 rounded-xl bg-[#F1F7F9] p-3 text-sm leading-6 text-[#496C77]"
                    role="status"
                  >
                    {speechStatusMessage}
                  </p>
                )}

                {speechErrorMessage && (
                  <p
                    className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700"
                    role="alert"
                  >
                    {speechErrorMessage}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => finishSession("manual")}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-7 py-3 text-base font-bold text-white transition hover:bg-[#2A7387]"
                >
                  <i className="bi bi-check-circle" aria-hidden="true" />
                  Selesai
                </button>
              </div>
            </div>
          )}

          {/* PERUBAHAN: tampilan khusus sesi yang habis waktu tanpa jawaban. */}
          {finished && emptyTimeout && (
          <div className="mt-8 rounded-3xl border border-[#DCEBF0] bg-[#F1F7F9] p-6 text-center sm:p-9">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white">
              <i
                className="bi bi-hourglass-end text-3xl text-[#2A7387]"
                aria-hidden="true"
              />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-[#0C3846]">
              Waktu aktivitas telah selesai
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#65828B]">
              Sesi ini belum disimpan karena belum ada jawaban yang disampaikan.
              Kamu dapat mencoba skenario baru ketika siap.
            </p>

            {/* PERUBAHAN: pemutar dan unduhan dokumentasi setelah sesi. */}
            <SessionMediaPanel
              phase="finished"
              cameraEnabled={cameraEnabled}
              videoDocumentationEnabled={videoDocumentationEnabled}
              cameraActive={cameraActive}
              isRecording={isRecording}
              isPreparingMedia={isPreparingMedia}
              recordingUrl={recordingUrl}
              recordingReady={recordingReady}
              recordingFileName={recordingFileName}
              mediaError={mediaError}
              videoRef={combinedVideoRef}
              onCameraEnabledChange={handleCameraEnabledChange}
              onVideoDocumentationChange={setVideoDocumentationEnabled}
              onStopMedia={stopSessionMedia}
              onClearRecording={clearRecording}
            />

            {/* PERUBAHAN: ringkasan observasi visual setelah sesi selesai. */}
            <FacialExpressionPanel
              enabled={facialAnalysisEnabled}
              cameraActive={cameraActive}
              isLoading={isFacialAnalysisLoading}
              faceDetected={facialFaceDetected}
              latestPrediction={latestFacialPrediction}
              observationsCount={facialObservations.length}
              speechSegmentCount={transcriptSegments.length}
              error={facialAnalysisError}
              completed
            />

            <button
              type="button"
              onClick={resetSession}
              className="mt-7 min-h-12 rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387]"
            >
              Coba lagi
            </button>
          </div>
          )}

          {finished && !emptyTimeout && (
            <div className="mt-8 rounded-3xl bg-[#F1F7F9] p-6 text-center sm:p-9">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white">
                <i
                  className="bi bi-chat-heart text-3xl text-[#2A7387]"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-[#0C3846]">
                {sessionRecord?.evaluation?.status === "unsafe"
                  ? "Mari pertimbangkan pilihan yang lebih aman"
                  : "Terima kasih sudah menyampaikan pendapatmu!"}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#65828B]">
                {sessionRecord?.evaluation?.message ??
                  "Terima kasih sudah mencoba menyampaikan pendapatmu."}
              </p>

              {saveWarning && (
                <p
                  className="mt-4 rounded-xl border border-[#E7D6A9] bg-[#FFF8E8] p-3 text-sm leading-6 text-[#76551B]"
                  role="alert"
                >
                  Data sesi atau profil belajar belum berhasil disimpan pada
                  perangkat ini. Jawaban masih terlihat selama halaman ini
                  terbuka.
                </p>
              )}

              {sessionRecord && (
                <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-[#DCEBF0] bg-white p-5 text-left">
                  <p className="text-xs font-bold text-[#2A7387]">
                    RINGKASAN PENDAPATMU
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#0C3846]">
                    {sessionRecord.scenarioTitle}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#496C77]">
                    {sessionRecord.responseText ||
                      "Belum ada jawaban yang dituliskan."}
                  </p>
                  {/* PERUBAHAN: ringkasan menggunakan tiga dimensi evaluasi. */}
                  <div className="mt-4 rounded-xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      ASPEK YANG TERIDENTIFIKASI
                    </p>

                    <ul className="mt-3 space-y-2">
                      {(
                        [
                          [
                            "Perasaan atau pendapat",
                            sessionRecord.indicators.hasFeelingExpression ||
                              sessionRecord.indicators.hasOpinionExpression,
                          ],
                          [
                            "Pilihan tindakan",
                            sessionRecord.indicators.hasActionChoice,
                          ],
                          ["Alasan", sessionRecord.indicators.hasReason],
                        ] as const
                      ).map(([label, complete]) => (
                        <li key={label} className="flex items-center gap-2 text-sm">
                          <i
                            className={`bi ${
                              complete
                                ? "bi-check-circle-fill text-[#438B63]"
                                : "bi-circle text-[#A6B8BE]"
                            }`}
                            aria-hidden="true"
                          />

                          <span className="text-[#496C77]">{label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-3 text-xs text-[#65828B]">
                    Waktu kegiatan:{" "}
                    {Math.floor(sessionRecord.durationSeconds / 60)} menit{" "}
                    {sessionRecord.durationSeconds % 60} detik.
                  </p>
                </div>
              )}

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                {/* PERUBAHAN: pemutar dan unduhan dokumentasi setelah sesi. */}
                <SessionMediaPanel
                  phase="finished"
                  cameraEnabled={cameraEnabled}
                  videoDocumentationEnabled={videoDocumentationEnabled}
                  cameraActive={cameraActive}
                  isRecording={isRecording}
                  isPreparingMedia={isPreparingMedia}
                  recordingUrl={recordingUrl}
                  recordingReady={recordingReady}
                  recordingFileName={recordingFileName}
                  mediaError={mediaError}
                  videoRef={combinedVideoRef}
                  onCameraEnabledChange={handleCameraEnabledChange}
                  onVideoDocumentationChange={setVideoDocumentationEnabled}
                  onStopMedia={stopSessionMedia}
                  onClearRecording={clearRecording}
                />

                <button
                  type="button"
                  onClick={resetSession}
                  className="min-h-12 rounded-xl bg-[#0C3846] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387]"
                >
                  Mulai skenario baru
                </button>
                <Link
                  href="/aktivitas"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#DCEBF0] bg-white px-6 py-3 text-sm font-bold text-[#0C3846] transition hover:border-[#9FD3E3]"
                >
                  Aktivitas lain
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
