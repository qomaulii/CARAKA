"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { CREATIVITY_SCENES } from "@/data/creativityScenes";
import {
  analyzeCreativityResponse,
  chooseCreativityScene,
  loadCreativityProfile,
  saveCreativityProfile,
  saveCreativitySession,
  updateCreativityProfile,
} from "@/lib/creativityAdaptation";
import { detectSceneObjects } from "@/lib/creativityVision";
import { useSpeechToText } from "@/lib/useSpeechToText";
import type {
  CreativityFinishReason,
  CreativityInputMode,
  CreativityObjectDetectionStatus,
  CreativityScene,
  CreativitySessionRecord,
  CreativityStimulusObject,
  DetectedVisionObject,
} from "@/lib/creativityTypes";
import { saveActivityHistory } from "@/lib/activityStorage";
import { getDevelopmentLevel } from "@/lib/developmentLevel"; // PERUBAHAN: gunakan rubrik lima tingkat untuk hasil siswa.
import { useStudentProfile } from "@/components/StudentProfileProvider";
import SessionMediaPanel from "@/components/SessionMediaPanel";
import { useSessionMedia } from "@/lib/useSessionMedia";
import {
  computeComplexityChange,
  syncLearningSession,
} from "@/lib/learningSessionsSync";

const TOTAL_SECONDS = 5 * 60;

const STARTER_QUESTIONS = [
  "Apa yang kamu lihat di gambar ini, dan apa yang sedang terjadi?",
  "Menurutmu, apa yang dirasakan orang atau tokoh di gambar ini, dan kenapa?",
  "Apa yang akan terjadi setelah ini?",
];

const HELPER_HINT =
  "Coba amati satu bagian gambar yang paling menarik perhatianmu. Apa yang kamu perhatikan di sana?";

function appendUniqueMode(
  current: CreativityInputMode[],
  next: CreativityInputMode,
): CreativityInputMode[] {
  return current.includes(next) ? current : [...current, next];
}

export default function CreativityPlayer() {
  const { userId } = useStudentProfile();
  const [scene, setScene] = useState<CreativityScene | null>(null);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [inputMode, setInputMode] = useState<CreativityInputMode>("writing");
  const [inputModes, setInputModes] = useState<CreativityInputMode[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [helpShown, setHelpShown] = useState(false);
  const [helpCount, setHelpCount] = useState(0);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [sessionRecord, setSessionRecord] = useState<CreativitySessionRecord | null>(null);
  const [saveWarning, setSaveWarning] = useState(false);
  // PERUBAHAN: pengelolaan kamera dan dokumentasi Creativity.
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

  // State Computer Vision untuk deteksi objek otomatis dengan fallback metadata manual.
  const [visionStatus, setVisionStatus] = useState<"idle" | "detecting" | "ready">("idle");
  const [detectionStatus, setDetectionStatus] =
    useState<CreativityObjectDetectionStatus>("manual-metadata-placeholder");
  const [detectedVisionObjects, setDetectedVisionObjects] = useState<DetectedVisionObject[]>([]);
  const [activeSceneObjects, setActiveSceneObjects] = useState<CreativityStimulusObject[]>([]);

  const finishedRef = useRef(false);
  // Semua siswa memakai satu profil adaptasi; metadata kelompok pada scene bukan filter pengguna.
  const ageBand = "umum" as const;
  const responseWordCount = responseText.trim().split(/\s+/).filter(Boolean).length;
  const timerProgress = Math.min(100, (elapsedSeconds / TOTAL_SECONDS) * 100);

  // Gunakan hook Speech-to-Text bersama agar mendukung interim transcript dan penanganan error izin mikrofon.
  const {
    isListening,
    interimTranscript,
    statusMessage: speechStatusMessage,
    errorMessage: speechErrorMessage,
    startRecording,
    stopRecording,
    resetMessages: resetSpeechMessages,
  } = useSpeechToText({
    value: responseText,
    onChange: setResponseText,
    maxLength: 3000,
    onFinalTranscript: () => {
      setInputModes((previous) => appendUniqueMode(previous, "speech-to-text"));
    },
    onFallbackToText: () => {
      setInputMode("writing");
    },
  });

  const stopListening = useCallback(() => {
    stopRecording();
  }, [stopRecording]);

  const finishSession = useCallback(
    (finishReason: CreativityFinishReason) => {
      if (!scene || !startedAt || finishedRef.current) return;
      finishedRef.current = true;
      stopListening();
      stopSessionMedia();

      const completedAt = new Date();
      const elapsedFromStart = Math.floor(
        (completedAt.getTime() - new Date(startedAt).getTime()) / 1000,
      );
      const durationSeconds = Math.max(
        0,
        Math.min(TOTAL_SECONDS, elapsedFromStart || elapsedSeconds),
      );

      const effectiveObjects =
        activeSceneObjects.length > 0 ? activeSceneObjects : scene.objects;
      const indicators = analyzeCreativityResponse(
        responseText,
        scene,
        effectiveObjects,
      );
      // PERUBAHAN: rubrik formatif memberi nilai dasar atas usaha menjawab,
      // lalu menilai pengamatan, keragaman ide, alasan, dan pengembangan gagasan.
      const hasCreativeResponse = responseText.trim().length > 0;
      const score = hasCreativeResponse
        ? Math.min(100,
            30 +
            Math.min(indicators.mentionedObjectCount, 3) * 10 +
            Math.min(Math.max(0, indicators.ideaVarietyCount - 1), 3) * 8 +
            (indicators.hasReason ? 12 : 0) +
            (indicators.hasEmotionObservation ? 8 : 0) +
            (indicators.hasFuturePrediction ? 8 : 0))
        : 0;
      const strengths = [
        indicators.mentionedObjectCount > 0 ? "Kamu sudah mengamati dan menyebutkan bagian dari gambar." : "",
        indicators.ideaVarietyCount > 1 ? "Kamu sudah mengembangkan lebih dari satu gagasan." : "",
        indicators.hasReason ? "Kamu sudah mulai menjelaskan alasan dari idemu." : "",
      ].filter(Boolean);
      if (hasCreativeResponse && strengths.length === 0) {
        strengths.push("Kamu sudah mencoba mengamati gambar dan menyampaikan gagasan dengan caramu sendiri.");
      }
      const growthAreas = [
        indicators.mentionedObjectCount === 0 ? "Coba ceritakan satu hal yang kamu lihat pada gambar." : "",
        indicators.ideaVarietyCount < 2 ? "Coba tambahkan gagasan lain dari sudut pandang berbeda." : "",
        !indicators.hasReason ? "Coba ceritakan mengapa kamu memilih gagasan tersebut." : "",
        !indicators.hasFuturePrediction ? "Coba bayangkan apa yang dapat terjadi selanjutnya." : "",
      ].filter(Boolean);
      const currentProfile = loadCreativityProfile(userId);
      const updatedProfile = updateCreativityProfile(
        currentProfile,
        indicators,
        scene.id,
      );

      const session: CreativitySessionRecord = {
        schemaVersion: 1,
        sessionId:
          typeof window !== "undefined" && window.crypto?.randomUUID
            ? window.crypto.randomUUID()
            : `creativity-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        activity: "creativity",
        ageBand,
        sceneId: scene.id,
        sceneTitle: scene.title,
        imageSrc: scene.imageSrc,
        complexityUsed: scene.complexity,
        sceneObjects: effectiveObjects.map((object) => object.name),
        detectedVisionObjects,
        objectDetectionStatus: detectionStatus,
        responseText: responseText.trim(),
        inputModes,
        startedAt,
        completedAt: completedAt.toISOString(),
        durationSeconds,
        assistanceCount: helpCount,
        assistanceShown: helpShown ? ["prompt-3-after-two-minutes"] : [],
        finishReason,
        indicators,
        score, // PERUBAHAN: simpan skor formatif pada sesi.
        strengths, // PERUBAHAN: simpan kekuatan respons.
        growthAreas, // PERUBAHAN: simpan area pengembangan.
      };

      const sessionSaved = saveCreativitySession(session, userId);
      const profileSaved = saveCreativityProfile(updatedProfile, userId);

      // PERUBAHAN: ringkasan analisis Creativity dimasukkan ke riwayat utama.
      // Data yang disimpan hanya berupa teks dan indikator, bukan gambar atau rekaman.
      const mentionedObjectsText =
        indicators.mentionedObjects.length > 0
          ? indicators.mentionedObjects.join(", ")
          : "Belum ada objek yang teridentifikasi dalam respons.";

      const analysisSummary =
        `Respons menyebut ${indicators.mentionedObjectCount} objek. ` +
        `Ragam ide yang teridentifikasi: ${indicators.ideaVarietyCount}. ` +
        `Alasan ${indicators.hasReason ? "teridentifikasi" : "belum teridentifikasi"}.`;

      const historySaved = saveActivityHistory({
        activity: "creativity",
        completedAt: session.completedAt,
        totalItems: 1,
        score, // PERUBAHAN: skor masuk ke laporan hasil belajar.
        category: scene.setting,
        durationSeconds,
        complexityUsed: scene.complexity,
        analysisSummary,
        analysisIndicators: [
          {
            label: "Objek referensi pada gambar",
            value: effectiveObjects.map((object) => object.name).join(", "),
          },
          {
            label: "Objek yang disebut siswa",
            value: mentionedObjectsText,
          },
          {
            label: "Jumlah objek yang disebut",
            value: indicators.mentionedObjectCount,
          },
          {
            label: "Ragam ide yang teridentifikasi",
            value: indicators.ideaVarietyCount,
          },
          {
            label: "Alasan",
            value: indicators.hasReason ? "Teridentifikasi" : "Belum teridentifikasi",
          },
        ],
        responses: [
          {
            label: `Ilustrasi: ${scene.title}`,
            prompt: [
              ...STARTER_QUESTIONS.slice(0, 2),
              `Konteks gambar: ${scene.setting}.`,
            ].join("\n"),
            response: responseText.trim(),
            explanation:
              `Objek yang teridentifikasi dalam respons: ${mentionedObjectsText} ` +
              `${indicators.hasReason ? "Respons juga memuat penanda alasan." : "Penanda alasan belum teridentifikasi."}`,
          },
        ],
      }, userId);

      setSessionRecord(session);

      // Sinkronkan ringkasan indikator non-pribadi ke Supabase (tanpa teks jawaban mentah atau media kamera/audio).
      const complexityChange = computeComplexityChange(
        currentProfile.complexity,
        updatedProfile.complexity,
      );
      const creativityRuleId =
        complexityChange === "increased"
          ? "INCREASE_IMAGE_COMPLEXITY"
          : complexityChange === "decreased"
            ? "SIMPLIFY_AFTER_REPEATED_DIFFICULTY"
            : "MAINTAIN_CURRENT_COMPLEXITY";

      const creativityReason =
        creativityRuleId === "INCREASE_IMAGE_COMPLEXITY"
          ? `Siswa menyebut ${indicators.mentionedObjectCount} objek dan menyertakan alasan; kompleksitas dinaikkan ke ${updatedProfile.complexity}.`
          : creativityRuleId === "SIMPLIFY_AFTER_REPEATED_DIFFICULTY"
            ? `Indikator respons rendah pada dua sesi berturut-turut; kompleksitas disederhanakan ke ${updatedProfile.complexity}.`
            : `Kompleksitas dipertahankan pada ${updatedProfile.complexity}.`;

      void syncLearningSession(
        {
          clientSessionId: session.sessionId,
          activityType: "creativity",
          completedAt: session.completedAt,
          durationSeconds,
          category: scene.setting,
          difficultyBefore: currentProfile.complexity,
          difficultyAfter: updatedProfile.complexity,
          difficultyChange: complexityChange,
          totalItems: effectiveObjects.length,
          correctCount: indicators.mentionedObjectCount,
          accuracy: score,
          indicators: {
            sceneId: scene.id,
            sceneTitle: scene.title,
            ageBand,
            sessionComplexity: scene.complexity,
            objectDetectionStatus: detectionStatus,
            referenceObjectCount: effectiveObjects.length,
            mentionedObjectCount: indicators.mentionedObjectCount,
            mentionedObjects: indicators.mentionedObjects,
            relatedContextTermCount: indicators.relatedContextTerms?.length ?? 0,
            hasReason: indicators.hasReason,
            hasEmotionObservation: indicators.hasEmotionObservation ?? false,
            hasFuturePrediction: indicators.hasFuturePrediction ?? false,
            ideaVarietyCount: indicators.ideaVarietyCount,
            wordCount: indicators.wordCount,
            isShortResponse: indicators.isShortResponse,
            assistanceCount: helpCount,
            inputModes,
            finishReason,
          },
          adaptiveRecommendation: {
            ruleId: creativityRuleId,
            previousComplexity: currentProfile.complexity,
            nextComplexity: updatedProfile.complexity,
            lowIndicatorStreak: updatedProfile.lowIndicatorStreak,
            message: creativityReason,
          },
        },
        userId,
      );

      // PERUBAHAN: peringatan memperhitungkan ketiga penyimpanan.
      setSaveWarning(!sessionSaved || !profileSaved || !historySaved);
      setFinished(true);
    }, [
      activeSceneObjects,
      ageBand,
      detectedVisionObjects,
      detectionStatus,
      elapsedSeconds,
      helpCount,
      helpShown,
      inputModes,
      responseText,
      scene,
      startedAt,
      stopListening,
      stopSessionMedia,
      userId, // PERUBAHAN: callback menyimpan data pada namespace akun aktif.
    ],
  );

  // PERBAIKAN: Timer dihitung dari waktu mulai agar tidak bergeser
  // jika tab browser sempat berada di latar belakang.
  useEffect(() => {
    if (!started || finished || !startedAt) return;

    const updateElapsedTime = () => {
      const elapsed = Math.floor(
        (Date.now() - new Date(startedAt).getTime()) / 1000,
      );
      setElapsedSeconds(Math.max(0, Math.min(TOTAL_SECONDS, elapsed)));
    };

    const timerId = window.setInterval(updateElapsedTime, 1000);

    return () => window.clearInterval(timerId);
  }, [started, finished, startedAt]);

  // PERUBAHAN: petunjuk hanya muncul atas permintaan siswa, maksimal tiga kali.
  function requestCreativityHint() {
    if (helpCount < 3) {
      setHelpCount((previous) => Math.min(3, previous + 1));
      setHelpShown(true);
    }
  }

  // Waktu habis menyelesaikan sesi tanpa menghapus respons atau memberi status gagal.
  useEffect(() => {
    if (started && !finished && elapsedSeconds >= TOTAL_SECONDS) {
      finishSession("timer");
    }
  }, [elapsedSeconds, finishSession, finished, started]);

  // Jalankan Computer Vision secara non-blocking saat ilustrasi sesi aktif.
  useEffect(() => {
    if (!started || finished || !scene) return;

    let cancelled = false;

    detectSceneObjects(scene).then((result) => {
      if (cancelled) return;
      setDetectedVisionObjects(result.detectedObjects);
      setActiveSceneObjects(result.mergedObjects);
      setDetectionStatus(result.status);
      setVisionStatus("ready");
    });

    return () => {
      cancelled = true;
    };
  }, [finished, scene, started]);

  function startSession() {
    const profile = loadCreativityProfile(userId);
    const selectedScene = chooseCreativityScene(CREATIVITY_SCENES, profile);

    if (!selectedScene) return;

    finishedRef.current = false;
    setScene(selectedScene);
    setStartedAt(new Date().toISOString());
    setElapsedSeconds(0);
    setResponseText("");
    setInputMode("writing");
    setInputModes([]);
    resetSpeechMessages();
    setHelpShown(false);
    setHelpCount(0);
    setSessionRecord(null);
    setSaveWarning(false);
    setVisionStatus("detecting");
    setDetectionStatus(selectedScene.objectDetectionStatus);
    setDetectedVisionObjects([]);
    setActiveSceneObjects(selectedScene.objects);
    setFinished(false);
    setStarted(true);
  }

  async function handleStartSession() {
    await startSessionMedia();
    startSession();
  }

  function handleTextChange(value: string) {
    setResponseText(value);
    if (value.trim()) {
      setInputModes((previous) => appendUniqueMode(previous, "writing"));
    }
  }

  function startSpeechToText() {
    const startedListening = startRecording();
    if (startedListening) {
      setInputMode("speech-to-text");
      setInputModes((previous) => appendUniqueMode(previous, "speech-to-text"));
    } else {
      setInputMode("writing");
    }
  }

  function chooseWritingMode() {
    stopListening();
    setInputMode("writing");
    resetSpeechMessages();
  }

  function resetSession() {
    stopListening();
    setScene(null);
    setStarted(false);
    setFinished(false);
    setResponseText("");
    setInputMode("writing");
    setInputModes([]);
    resetSpeechMessages();
    setElapsedSeconds(0);
    setHelpShown(false);
    setHelpCount(0);
    setStartedAt(null);
    setSessionRecord(null);
    setSaveWarning(false);
    setVisionStatus("idle");
    setDetectionStatus("manual-metadata-placeholder");
    setDetectedVisionObjects([]);
    setActiveSceneObjects([]);
    stopSessionMedia();
    clearRecording();
    finishedRef.current = false;
  }

  const childFeedback = responseText.trim()
    ? "Wah, idemu menarik! Kamu boleh menambahkan bagian lain kalau masih punya ide."
    : "Tidak apa-apa. Kamu boleh mencoba menulis atau berbicara kapan saja.";

  return (
    <main className="student-game-page min-h-[calc(100vh-60px)] bg-transparent">

      <section className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/dashboard/aktivitas"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#4E6B75] transition hover:text-[#0C3846]"
          >
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Kembali ke aktivitas
          </Link>

          <div className="flex items-center gap-3 rounded-lg border border-[#D5E4E9] bg-white px-4 py-2">
            <span className="text-xs font-semibold text-[#0C3846]">Tantangan adaptif berdasarkan hasilmu</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/90 bg-white/82 p-5 shadow-[0_12px_34px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:p-6">
          <header className="flex flex-col gap-3 border-b border-[#EBF4F7] pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#FDF6E9]">
                <i className="bi bi-palette text-2xl text-[#94651B]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-[#94651B] uppercase">Aktivitas 02</p>
                <h1 className="text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">Creativity</h1>
              </div>
            </div>
            <p className="text-sm text-[#4E6B75]">Temukan ide dan kembangkan imajinasi dari sebuah stimulus gambar.</p>
          </header>

          {!started && !finished && (
            <div className="mt-7 grid gap-6 lg:grid-cols-12">
              <div className="glass-card rounded-3xl border border-white/80 bg-white/65 p-5 shadow-[0_16px_45px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-6 lg:col-span-7">
                <div className="flex items-center gap-3">
                  <i className="bi bi-stars text-xl text-[#94651B]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[#0C3846]">
                    Ayo, mulai petualangan ide!
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#4E6B75]">
                  Lihat satu gambar, ceritakan apa yang kamu amati, lalu kembangkan ide menurut imajinasimu.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#D5E4E9] bg-white p-4">
                    <i className="bi bi-image text-xl text-[#2A7387]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0C3846]">Satu gambar</p>
                    <p className="mt-1 text-xs leading-5 text-[#4E6B75]">Amati dengan caramu sendiri.</p>
                  </div>
                  <div className="rounded-lg border border-[#D5E4E9] bg-white p-4">
                    <i className="bi bi-mic text-xl text-[#2A7387]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0C3846]">Bicara atau menulis</p>
                    <p className="mt-1 text-xs leading-5 text-[#4E6B75]">Pilih cara yang paling nyaman.</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between glass-card rounded-3xl border border-white/80 bg-white/70 p-5 shadow-[0_16px_45px_rgba(12,56,70,0.06)] backdrop-blur-xl sm:p-6 lg:col-span-5">
                {/* PERUBAHAN: pilihan kamera dan dokumentasi Creativity. */}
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
                  videoRef={videoRef}
                  onCameraEnabledChange={setCameraEnabled}
                  onVideoDocumentationChange={setVideoDocumentationEnabled}
                  onStopMedia={stopSessionMedia}
                  onClearRecording={clearRecording}
                />

                <button
                  type="button"
                  onClick={handleStartSession} // PERUBAHAN: meminta izin media sebelum sesi.
                  disabled={isPreparingMedia} // PERUBAHAN: mencegah klik ganda.
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0C3846] px-6 text-base font-bold text-white transition hover:bg-[#1A5568] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPreparingMedia ? "Menyiapkan perangkat..." : "Mulai aktivitas"}
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {started && !finished && scene && (
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBF4F7] pb-4">
                <p className="text-sm font-bold text-[#0C3846]">
                  Petualangan ide
                </p>
                <span className="rounded-md bg-[#EBF4F7] px-3 py-1 text-xs font-semibold text-[#0C3846] tabular-nums">
                  Durasi 5 menit
                </span>
              </div>

              <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
                {/* Kolom Kiri: Stimulus Visual & Media */}
                <div className="lg:col-span-6">
                  {/* Satu ilustrasi dipilih sekali ketika sesi dimulai. */}
                  <div className="overflow-hidden rounded-xl border border-[#D5E4E9] bg-[#EAF5F7]">
                    <Image
                      src={scene.imageSrc}
                      alt={`Ilustrasi suasana ${scene.setting}`}
                      width={1200}
                      height={680}
                      priority
                      sizes="(max-width: 1024px) 100vw, 640px"
                      className="h-auto w-full object-cover"
                    />
                  </div>

                  {/* Status Computer Vision non-spoiler agar tidak membocorkan daftar objek ke siswa. */}
                  <p className="mt-2.5 flex items-center gap-2 text-xs text-[#4E6B75]" aria-live="polite">
                    <i className="bi bi-eye text-[#2A7387]" aria-hidden="true" />
                    {visionStatus === "detecting"
                      ? "Menyiapkan pengenalan objek gambar..."
                      : detectedVisionObjects.length > 0
                        ? `Gambar siap diamati (${detectedVisionObjects.length} deteksi visual otomatis + referensi adegan).`
                        : "Gambar siap diamati (menggunakan referensi adegan bawaan)."}
                  </p>

                  {/* PERUBAHAN: pratinjau kamera selama aktivitas Creativity. */}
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
                    videoRef={videoRef}
                    onCameraEnabledChange={setCameraEnabled}
                    onVideoDocumentationChange={setVideoDocumentationEnabled}
                    onStopMedia={stopSessionMedia}
                    onClearRecording={clearRecording}
                  />
                </div>

                {/* Kolom Kanan: Pemantik, Progress & Input Ide */}
                <div className="lg:col-span-6">
                  {/* Timer hanya berupa progress bar, tanpa alarm atau indikator merah. */}
                  <div className="rounded-lg border border-[#D5E4E9] bg-[#F7FAFB] p-4">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#4E6B75]">
                      <span className="flex items-center gap-2">
                        <i className="bi bi-hourglass-split text-[#2A7387]" aria-hidden="true" />
                        Waktu bermain
                      </span>
                      <span>{Math.max(0, TOTAL_SECONDS - elapsedSeconds) > 0 ? "Teruskan dengan santai" : "Sesi selesai"}</span>
                    </div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-[#D5E4E9]"
                      role="progressbar"
                      aria-label="Waktu aktivitas yang telah digunakan"
                      aria-valuemin={0}
                      aria-valuemax={TOTAL_SECONDS}
                      aria-valuenow={elapsedSeconds}
                    >
                      <div
                        className="h-full rounded-full bg-[#2A7387] transition-[width] duration-1000 ease-linear"
                        style={{ width: `${timerProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Dua pemantik pertama selalu muncul sejak awal sesi. */}
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {STARTER_QUESTIONS.slice(0, 1).map((question, index) => (
                      <div key={question} className="rounded-lg border border-[#D5E4E9] bg-white p-4">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EBF4F7] text-xs font-bold text-[#2A7387] tabular-nums">
                            {index + 1}
                          </span>
                          <span className="text-xs font-semibold text-[#4E6B75]">Pemantik</span>
                        </div>
                        <p className="mt-2.5 text-sm font-semibold leading-6 text-[#0C3846]">{question}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    {helpCount < 3 ? (
                      <button type="button" onClick={requestCreativityHint} className="inline-flex items-center gap-2 rounded-full border border-[#E7D6A9] bg-white/80 px-4 py-2 text-xs font-semibold text-[#94651B] shadow-sm backdrop-blur-xl">
                        <i className="bi bi-lightbulb" aria-hidden="true" />
                        Lihat petunjuk ({helpCount}/3)
                      </button>
                    ) : (
                      <p className="text-xs text-[#82969D]">Semua petunjuk sudah digunakan.</p>
                    )}
                    {helpShown && helpCount > 0 && (
                      <div className="mt-3 rounded-2xl border border-[#F2E5C8] bg-[#FFF9EC]/85 p-4 backdrop-blur-xl">
                        <p className="text-xs font-bold text-[#76551B]">Petunjuk {helpCount} dari 3</p>
                        <p className="mt-2 text-sm leading-6 text-[#655638]">{[HELPER_HINT, STARTER_QUESTIONS[1], STARTER_QUESTIONS[2]][helpCount - 1]}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-6">
                    <h2 className="text-base font-bold text-[#0C3846]">Bagikan idemu</h2>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={chooseWritingMode}
                        aria-pressed={inputMode === "writing"}
                        className={`flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${inputMode === "writing" ? "border-[#2A7387] bg-[#EBF4F7] text-[#0C3846]" : "border-[#D5E4E9] bg-white text-[#4E6B75]"}`}
                      >
                        <i className="bi bi-pencil-square text-base" aria-hidden="true" />
                        Menulis
                      </button>
                      <button
                        type="button"
                        onClick={isListening ? stopListening : startSpeechToText}
                        aria-pressed={inputMode === "speech-to-text"}
                        className={`flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${inputMode === "speech-to-text" ? "border-[#2A7387] bg-[#EBF4F7] text-[#0C3846]" : "border-[#D5E4E9] bg-white text-[#4E6B75]"}`}
                      >
                        <i className={`bi ${isListening ? "bi-mic-fill" : "bi-mic"} text-base`} aria-hidden="true" />
                        {isListening ? "Berhenti bicara" : "Bicara"}
                      </button>
                    </div>

                    <label htmlFor="creativity-response" className="mt-4 block text-sm font-semibold text-[#0C3846]">
                      {inputMode === "speech-to-text" ? "Hasil ucapanmu" : "Tulis idemu di sini"}
                    </label>
                    <textarea
                      id="creativity-response"
                      value={responseText}
                      onChange={(event: ChangeEvent<HTMLTextAreaElement>) => handleTextChange(event.target.value)}
                      maxLength={3000}
                      rows={6}
                      placeholder="Aku melihat..., lalu mungkin..."
                      className="mt-2 min-h-36 w-full resize-y rounded-lg border border-[#D5E4E9] bg-white p-4 text-base leading-7 text-[#0C3846] outline-none placeholder:text-[#8CA3AB] focus:border-[#2A7387] focus:ring-2 focus:ring-[#EBF4F7]"
                    />
                    <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#4E6B75]">
                      <span>{responseWordCount > 0 ? "Jawabanmu tersimpan sementara selama sesi." : "Tidak ada jawaban benar atau salah."}</span>
                      <span className="tabular-nums">{responseText.length}/3000</span>
                    </div>

                    {interimTranscript && (
                      <p className="mt-3 rounded-lg bg-[#EBF4F7] p-3 text-sm leading-6 text-[#4E6B75]">
                        <strong>Transkripsi sementara:</strong> {interimTranscript}
                      </p>
                    )}

                    {speechStatusMessage && (
                      <p className="mt-3 rounded-lg bg-[#EBF4F7] p-3 text-sm leading-6 text-[#0C3846]" role="status">
                        {speechStatusMessage}
                      </p>
                    )}

                    {speechErrorMessage && (
                      <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700" role="alert">
                        {speechErrorMessage}
                      </p>
                    )}

                    {responseWordCount > 0 && (
                      <p className="mt-3 rounded-lg bg-[#EBF4F7] p-3 text-sm leading-6 text-[#0C3846]">
                        {childFeedback}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => finishSession("manual")}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0C3846] px-7 text-sm font-bold text-white transition hover:bg-[#1A5568]"
                    >
                      <i className="bi bi-check-circle" aria-hidden="true" />
                      Selesai
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {finished && (
            <div className="mt-8 glass-card rounded-3xl border border-white/80 bg-white/70 p-6 text-center shadow-[0_18px_50px_rgba(12,56,70,0.08)] backdrop-blur-xl sm:p-9">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white">
                <i className="bi bi-stars text-3xl text-[#94651B]" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-[#0C3846]">
                Terima kasih sudah berbagi ide!
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#65828B]">
                {responseText.trim()
                  ? "Wah, idemu menarik! Setiap orang bisa melihat sesuatu dengan cara yang berbeda."
                  : "Terima kasih sudah mencoba. Kamu boleh kembali dan berbagi ide kapan saja."}
              </p>
              {saveWarning && (
                <p className="mt-4 rounded-xl border border-[#E7D6A9] bg-[#FFF8E8] p-3 text-sm leading-6 text-[#76551B]" role="alert">
                  Data sesi atau profil belajar belum berhasil disimpan pada perangkat ini. Jawaban masih terlihat selama halaman ini terbuka.
                </p>
              )}
              {sessionRecord && (
                <div className="mt-5 w-full rounded-3xl border border-white/80 bg-white/75 p-5 text-left shadow-[0_16px_45px_rgba(12,56,70,0.08)] backdrop-blur-xl sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#2A7387]">Perkembangan idemu</p>
                      <p className="mt-1 text-2xl font-bold text-[#0C3846]">{getDevelopmentLevel(sessionRecord.score ?? 30).label}</p>
                    </div>
                    <span className="rounded-full bg-[#EAF5F0] px-3 py-1.5 text-xs font-bold text-[#397B5B]">
                      {sessionRecord.indicators.ideaVarietyCount > 1 ? "Ide beragam" : "Terus berlatih"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#65828B]">{getDevelopmentLevel(sessionRecord.score ?? 30).description}</p>
                  <details className="mt-5 rounded-2xl border border-[#DCEBF0] bg-white/75">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-[#0C3846] [&::-webkit-details-marker]:hidden">
                      Lihat penilaian jawaban
                      <i className="bi bi-chevron-down text-[#65828B]" aria-hidden="true" />
                    </summary>
                    <div className="grid gap-4 border-t border-[#EAF1F3] p-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#F0F8F4] p-4">
                      <h3 className="text-sm font-bold text-[#286447]">Hal yang sudah kamu kuasai</h3>
                      <ul className="mt-2 space-y-2 text-sm leading-6 text-[#496C5A]">
                        {(sessionRecord.strengths?.length ? sessionRecord.strengths : ["Kamu sudah mencoba menyampaikan ide."]).map((item) => <li key={item}>• {item}</li>)}
                      </ul>
                    </div>
                    <div className="rounded-2xl bg-[#FFF8E8] p-4">
                      <h3 className="text-sm font-bold text-[#76551B]">Hal yang dapat kamu kembangkan</h3>
                      <ul className="mt-2 space-y-2 text-sm leading-6 text-[#806D48]">
                        {(sessionRecord.growthAreas?.length ? sessionRecord.growthAreas : ["Terus kembangkan idemu melalui latihan berikutnya."]).map((item) => <li key={item}>• {item}</li>)}
                      </ul>
                    </div>
                    </div>
                  </details>
                  <details className="mt-3 rounded-2xl border border-[#DCEBF0] bg-white/75">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-bold text-[#0C3846] [&::-webkit-details-marker]:hidden">
                      Lihat hasil analisis gambar
                      <i className="bi bi-chevron-down text-[#65828B]" aria-hidden="true" />
                    </summary>
                    <div className="border-t border-[#EAF1F3] p-4">
                      <p className="text-xs font-bold text-[#65828B]">OBJEK PADA GAMBAR</p>
                      <p className="mt-1 text-sm leading-6 text-[#365965]">{sessionRecord.sceneObjects.join(", ") || "Belum ada objek referensi."}</p>
                      <p className="mt-3 text-xs font-bold text-[#65828B]">OBJEK YANG TERDETEKSI</p>
                      <p className="mt-1 text-sm leading-6 text-[#365965]">
                        {sessionRecord.detectedVisionObjects?.length
                          ? sessionRecord.detectedVisionObjects.map((item) => item.rawClass).join(", ")
                          : "Belum ada objek yang terdeteksi oleh kamera."}
                      </p>
                    </div>
                  </details>
                  <p className="mt-4 text-xs text-[#82969D]">Waktu kegiatan: {Math.floor(sessionRecord.durationSeconds / 60)} menit {sessionRecord.durationSeconds % 60} detik.</p>
                </div>
              )}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={resetSession}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0C3846] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2A7387]"
                >
                  Mulai gambar baru
                </button>
                <Link
                  href="/dashboard/aktivitas"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#DCEBF0] bg-white px-5 py-3 text-sm font-bold text-[#0C3846] transition hover:border-[#9FD3E3]"
                >
                  Aktivitas lain
                </Link>
              </div>
              <div className="mt-5 w-full">
                {/* PERUBAHAN: dokumentasi ditempatkan setelah navigasi dan memakai lebar penuh. */}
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
                  videoRef={videoRef}
                  onCameraEnabledChange={setCameraEnabled}
                  onVideoDocumentationChange={setVideoDocumentationEnabled}
                  onStopMedia={stopSessionMedia}
                  onClearRecording={clearRecording}
                />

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
