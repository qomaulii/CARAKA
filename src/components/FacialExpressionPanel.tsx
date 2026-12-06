
"use client";

// PERUBAHAN: panel informasi prediksi visual FER.

import type { TimedFacialExpressionObservation } from "@/lib/useFacialExpressionRecognition";

interface FacialExpressionPanelProps {
  enabled: boolean;
  cameraActive: boolean;
  isLoading: boolean;
  faceDetected: boolean;
  latestPrediction: TimedFacialExpressionObservation | null;
  observationsCount: number;
  speechSegmentCount: number;
  error: string;
  completed?: boolean;
}

const EXPRESSION_LABELS: Record<string, string> = {
  angry: "Marah",
  disgust: "Jijik",
  fearful: "Takut",
  happy: "Senang",
  neutral: "Netral",
  sad: "Sedih",
  surprised: "Terkejut",
};

function formatSessionTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function FacialExpressionPanel({
  enabled,
  cameraActive,
  isLoading,
  faceDetected,
  latestPrediction,
  observationsCount,
  speechSegmentCount,
  error,
  completed = false,
}: FacialExpressionPanelProps) {
  if (!enabled) return null;

  return (
    <section
      className="mt-4 rounded-2xl border border-[#DCEBF0] bg-white p-4 sm:p-5"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#0C3846]">
          Analisis ekspresi visual
        </h3>

        <span className="rounded-full bg-[#F1F7F9] px-3 py-1 text-[10px] font-semibold text-[#65828B]">
          {completed ? "Sesi selesai" : "Fitur opsional"}
        </span>
      </div>

      {error && (
        <p
          className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {!completed && !cameraActive && !error && (
        <p className="mt-3 text-xs leading-5 text-[#65828B]">
          Kamera belum aktif. Analisis visual tidak berjalan, tetapi aktivitas
          tetap dapat dilanjutkan.
        </p>
      )}

      {!completed && isLoading && (
        <p className="mt-3 text-xs leading-5 text-[#65828B]" role="status">
          Menyiapkan model analisis ekspresi visual...
        </p>
      )}

      {!completed &&
        cameraActive &&
        !isLoading &&
        !error &&
        !faceDetected && (
          <p className="mt-3 text-xs leading-5 text-[#65828B]">
            Wajah belum terdeteksi pada pengamatan terakhir. Pastikan wajah
            berada di dalam jangkauan kamera.
          </p>
        )}

      {latestPrediction && (faceDetected || completed) && (
        <div className="mt-4 rounded-xl bg-[#F7FBFC] p-4">
          <p className="text-xs font-semibold text-[#65828B]">
            KATEGORI PREDIKSI MODEL
          </p>

          <p className="mt-2 text-xl font-bold text-[#0C3846]">
            {EXPRESSION_LABELS[latestPrediction.label] ??
              latestPrediction.label}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#65828B]">
            <span>
              Skor relatif model:{" "}
              {(latestPrediction.modelScore * 100).toFixed(1)}%
            </span>
            <span>
              Waktu sesi:{" "}
              {formatSessionTime(latestPrediction.sessionElapsedMs)}
            </span>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#65828B]">
        <span>Observasi visual: {observationsCount}</span>
        <span>Segmen ucapan: {speechSegmentCount}</span>
      </div>

      <p className="mt-3 rounded-xl border border-[#DCEBF0] bg-white p-3 text-xs leading-5 text-[#65828B]">
        Hasil ini merupakan prediksi pola ekspresi oleh model, bukan kepastian
        mengenai perasaan atau kondisi siswa. Skor model bukan probabilitas
        psikologis dan tidak digunakan untuk menentukan nilai maupun
        kompleksitas pembelajaran.
      </p>
    </section>
  );
}
