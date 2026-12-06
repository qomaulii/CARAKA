
"use client";

// PERUBAHAN: hook FER dengan pengelolaan lifecycle dan state yang aman.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  FacialExpressionEngine,
  FacialExpressionPrediction,
} from "@/lib/facialExpressionRecognition";

// PERUBAHAN: menyimpan hasil prediksi beserta waktu relatif sesi.
export interface TimedFacialExpressionObservation
  extends FacialExpressionPrediction {
  sessionElapsedMs: number;
}

interface UseFacialExpressionRecognitionOptions {
  enabled: boolean;
  video: HTMLVideoElement | null;
  sessionStartedAt: string | null;
  intervalMs?: number;
}

const MAX_OBSERVATIONS = 300;

export function useFacialExpressionRecognition({
  enabled,
  video,
  sessionStartedAt,
  intervalMs = 1000,
}: UseFacialExpressionRecognitionOptions) {
  // STATE: status proses FER.
  const [isLoading, setIsLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);

  // STATE: hasil prediksi terbaru.
  const [latestPrediction, setLatestPrediction] =
    useState<TimedFacialExpressionObservation | null>(null);

  // STATE: riwayat pengamatan sementara.
  const [observations, setObservations] = useState<
    TimedFacialExpressionObservation[]
  >([]);

  // STATE: pesan kesalahan inferensi.
  const [error, setError] = useState("");

  const [observationSessionStartedAt, setObservationSessionStartedAt] =
  useState<string | null>(null);

  // PERUBAHAN: mengenali sesi yang sedang diproses.
  // Ref tidak memicu render tambahan ketika nilainya berubah.
  const sessionKeyRef = useRef<string | null>(null);

  // PERUBAHAN: validasi timestamp dilakukan saat render,
  // bukan melalui setState di dalam useEffect.
  const parsedSessionStartTime = sessionStartedAt
    ? Date.parse(sessionStartedAt)
    : Number.NaN;

  const validSessionStartTime = Number.isFinite(
    parsedSessionStartTime,
  );

  // PERUBAHAN: pesan validasi diturunkan langsung dari input.
  const sessionTimeError =
    enabled &&
    sessionStartedAt !== null &&
    !validSessionStartTime
      ? "Waktu mulai sesi tidak valid. Analisis visual tidak dijalankan."
      : "";

  // PERUBAHAN: normalisasi interval inferensi.
  const safeIntervalMs = Number.isFinite(intervalMs)
    ? Math.max(500, intervalMs)
    : 1000;

  // PERUBAHAN: membersihkan seluruh hasil FER sementara.
  const clearObservations = useCallback(() => {
    setLatestPrediction(null);
    setObservations([]);
    setFaceDetected(false);
    setError("");
  }, []);

  // PERUBAHAN: identifikasi apakah hasil berasal dari sesi aktif.
  const isCurrentSession =
    sessionStartedAt !== null &&
    observationSessionStartedAt === sessionStartedAt;

  // PERUBAHAN: hanya jalankan FER jika seluruh prasyarat tersedia.
  const canRun =
    enabled &&
    video !== null &&
    sessionStartedAt !== null &&
    validSessionStartTime;

  useEffect(() => {
    // PERUBAHAN: tidak ada setState sinkron di dalam effect.
    // Effect hanya mengelola resource eksternal.
    if (
      !enabled ||
      !video ||
      !sessionStartedAt ||
      !validSessionStartTime
    ) {
      return;
    }

    const activeVideo: HTMLVideoElement = video;
    let cancelled = false;
    let failed = false;

    let engine: FacialExpressionEngine | null = null;

    let startTimeoutId: number | null = null;
    let frameTimeoutId: number | null = null;

    // PERUBAHAN: referensi proses inferensi agar engine
    // tidak ditutup ketika prediksi masih berjalan.
    let processingPromise: Promise<void> | null = null;

    // PERUBAHAN: satu kali inferensi pada frame kamera.
    async function processFrame(): Promise<void> {
      if (cancelled || failed || !engine) {
        return;
      }

      try {
        // PERUBAHAN: periksa kesiapan video sebelum inferensi.
        // Jika frame belum tersedia, loop tetap akan dijadwalkan.
        if (
          activeVideo.readyState <
          HTMLMediaElement.HAVE_CURRENT_DATA ||
          activeVideo.videoWidth <= 0 ||
          activeVideo.videoHeight <= 0
        ) {
          setFaceDetected(false);
          setLatestPrediction(null);
          return;
        }

        // PERUBAHAN: hitung waktu relatif sejak sesi dimulai.
        const sessionElapsedMs = Math.max(
          0,
          Date.now() - parsedSessionStartTime,
        );

        // PERUBAHAN: timestamp sesi diberikan kepada engine.
        const prediction = await engine.predict(
          activeVideo,
          sessionElapsedMs,
        );

        if (cancelled) return;

        // PERUBAHAN: tangani kondisi wajah tidak terdeteksi.
        if (!prediction) {
          setFaceDetected(false);
          setLatestPrediction(null);
          return;
        }

        // PERUBAHAN: susun hasil pengamatan FER.
        const observation: TimedFacialExpressionObservation = {
          ...prediction,
          sessionElapsedMs: prediction.timestampMs,
        };

        setFaceDetected(true);
        setLatestPrediction(observation);

        // PERUBAHAN: batasi maksimal 300 pengamatan sementara.
        setObservations((previous) =>
          [...previous, observation].slice(-MAX_OBSERVATIONS),
        );
      } catch (caughtError) {
        if (cancelled) return;

        failed = true;

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Analisis ekspresi visual mengalami gangguan.",
        );

        setFaceDetected(false);
        setLatestPrediction(null);

        // PERUBAHAN: hentikan engine setelah inferensi gagal.
        const failedEngine = engine;
        engine = null;

        if (failedEngine) {
          void failedEngine.close().catch(() => {
            // Abaikan kegagalan saat menutup resource.
          });
        }
      }
    }

    // PERUBAHAN: jadwalkan inferensi berikutnya setelah
    // proses sebelumnya selesai agar tidak terjadi overlap.
    function scheduleNextFrame() {
      if (cancelled || failed) return;

      frameTimeoutId = window.setTimeout(
        runFrame,
        safeIntervalMs,
      );
    }

    // PERUBAHAN: jalankan satu siklus inferensi.
    function runFrame() {
      if (cancelled || failed || !engine) return;

      const currentTask = processFrame();

      processingPromise = currentTask;

      void currentTask.then(() => {
        if (processingPromise === currentTask) {
          processingPromise = null;
        }

        scheduleNextFrame();
      });
    }

    // PERUBAHAN: inisialisasi engine FER secara dinamis.
    async function initializeEngine() {
      try {
        const {
          createFacialExpressionEngine,
        } = await import(
          "@/lib/facialExpressionRecognition"
        );

        if (cancelled) return;

        const createdEngine =
          await createFacialExpressionEngine();

        // PERUBAHAN: engine langsung ditutup jika effect
        // sudah dibatalkan selama proses inisialisasi.
        if (cancelled) {
          await createdEngine.close();
          return;
        }

        engine = createdEngine;

        setIsLoading(false);

        // PERUBAHAN: mulai inferensi pertama.
        runFrame();
      } catch (initializationError) {
        if (cancelled) return;

        setError(
          initializationError instanceof Error
            ? initializationError.message
            : "Model FER tidak dapat dimuat.",
        );

        setIsLoading(false);
        setFaceDetected(false);
      }
    }

    // PERUBAHAN: pindahkan perubahan state awal ke callback
    // asinkron agar tidak melanggar react-hooks/set-state-in-effect.
    startTimeoutId = window.setTimeout(() => {
      startTimeoutId = null;

      if (cancelled) return;

      // PERUBAHAN: bersihkan hasil hanya ketika sesi berubah.
      // Mematikan dan mengaktifkan FER pada sesi yang sama
      // tidak menghapus riwayat pengamatan sebelumnya.
      if (sessionKeyRef.current !== sessionStartedAt) {
        sessionKeyRef.current = sessionStartedAt;

        setObservationSessionStartedAt(sessionStartedAt);
        setLatestPrediction(null);
        setObservations([]);
      }

      setIsLoading(true);
      setFaceDetected(false);
      setError("");

      void initializeEngine();
    }, 0);

    // PERUBAHAN: cleanup lifecycle FER.
    return () => {
      cancelled = true;

      // Hentikan timer inisialisasi.
      if (startTimeoutId !== null) {
        window.clearTimeout(startTimeoutId);
      }

      // Hentikan jadwal inferensi berikutnya.
      if (frameTimeoutId !== null) {
        window.clearTimeout(frameTimeoutId);
      }

      // PERUBAHAN: tunggu inferensi yang sedang berjalan
      // sebelum menutup engine MediaPipe dan ONNX Runtime.
      if (engine) {
        const engineToClose = engine;
        engine = null;

        void (async () => {
          if (processingPromise) {
            await processingPromise;
          }

          await engineToClose.close();
        })().catch(() => {
          // Abaikan kegagalan saat proses pembersihan.
        });
      }
    };
  }, [
    enabled,
    video,
    sessionStartedAt,
    validSessionStartTime,
    parsedSessionStartTime,
    safeIntervalMs,
  ]);

  // PERUBAHAN: hasil tetap tersedia setelah analisis dihentikan,
  // tetapi status loading dan deteksi hanya aktif ketika FER berjalan.
  return {
    isLoading: canRun && isCurrentSession && isLoading,

    faceDetected:
      canRun && isCurrentSession && faceDetected,

    latestPrediction: isCurrentSession
      ? latestPrediction
      : null,

    observations: isCurrentSession
      ? observations
      : [],

    error: sessionTimeError ||
      (isCurrentSession ? error : ""),

    clearObservations,
  };
}
