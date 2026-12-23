
"use client";

import { useState } from "react";
import type { RefCallback } from "react";

type SessionMediaPhase = "setup" | "active" | "finished";

interface SessionMediaPanelProps {
  phase: SessionMediaPhase;
  cameraEnabled: boolean;
  videoDocumentationEnabled: boolean;
  cameraActive: boolean;
  isRecording: boolean;
  isPreparingMedia: boolean;
  recordingUrl: string | null;
  recordingReady: boolean;
  recordingFileName: string;
  mediaError: string;
  videoRef: RefCallback<HTMLVideoElement>;
  onCameraEnabledChange: (enabled: boolean) => void;
  onVideoDocumentationChange: (enabled: boolean) => void;
  onStopMedia: () => void;
  onClearRecording: () => void;
}

export default function SessionMediaPanel({
  phase,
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
  onCameraEnabledChange,
  onVideoDocumentationChange,
  onStopMedia,
  onClearRecording,
}: SessionMediaPanelProps) {
  // PERUBAHAN: kontrol kamera dan preview disembunyikan sampai diminta siswa.
  const [expanded, setExpanded] = useState(false);

  if (phase === "setup") {
    return (
      <section className="mt-5 w-full min-w-0 rounded-2xl border border-[#DCEBF0] bg-white/80 p-4 shadow-[0_12px_34px_rgba(12,56,70,0.05)] backdrop-blur-xl sm:p-5">
        <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="flex w-full items-center justify-between gap-3 text-left">
          <span className="flex items-center gap-2">
            <i className="bi bi-camera-video text-xl text-[#2A7387]" aria-hidden="true" />
            <span className="text-sm font-bold text-[#0C3846]">Kamera dan dokumentasi</span>
            <span className="rounded-full bg-[#F1F7F9] px-2 py-1 text-[10px] font-semibold text-[#65828B]">Opsional</span>
          </span>
          <i className={`bi ${expanded ? "bi-chevron-up" : "bi-chevron-down"} text-[#65828B]`} aria-hidden="true" />
        </button>

        {expanded && <div>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={cameraEnabled}
            onChange={(event) => onCameraEnabledChange(event.target.checked)}
            className="mt-1 h-4 w-4 accent-[#2A7387]"
          />
          <span>
            <span className="block text-sm font-semibold text-[#173B46]">
              Aktifkan kamera
            </span>
            <span className="mt-1 block text-xs leading-5 text-[#65828B]">
              Kamera digunakan untuk pratinjau dan fitur analisis visual yang
              tersedia, tanpa merekam video.
            </span>
          </span>
        </label>

        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={videoDocumentationEnabled}
            onChange={(event) =>
              onVideoDocumentationChange(event.target.checked)
            }
            className="mt-1 h-4 w-4 accent-[#2A7387]"
          />
          <span>
            <span className="block text-sm font-semibold text-[#173B46]">
              Dokumentasi video dan suara
            </span>
            <span className="mt-1 block text-xs leading-5 text-[#65828B]">
              Merekam kegiatan menggunakan kamera dan mikrofon selama sesi
              berlangsung.
            </span>
          </span>
        </label>

        <div className="mt-4 rounded-xl bg-[#F7FBFC] p-3">
          <p className="text-xs leading-5 text-[#65828B]">
            Kamera dan mikrofon hanya diakses setelah kamu menekan tombol mulai
            dan memberikan izin melalui browser. Kamu tetap dapat mengikuti
            aktivitas tanpa mengaktifkan keduanya.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#65828B]">
            Penggunaan kamera oleh siswa harus memperoleh persetujuan orang tua
            atau wali sebelumnya. Rekaman diproses sementara di perangkat dan
            tidak dikirim ke server CARAKA.
          </p>
        </div>
        </div>}
      </section>
    );
  }

  if (phase === "active") {
    if (!cameraEnabled && !videoDocumentationEnabled && !mediaError) {
      return null;
    }

    return (
      <section className="mt-5 rounded-2xl border border-[#DCEBF0] bg-white p-4">
        <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="flex w-full items-center justify-between gap-3 text-left">
          <span className="text-sm font-bold text-[#0C3846]">Kamera dan dokumentasi sesi</span>
          <span className="flex items-center gap-2">
          {isRecording && (
            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
              <i className="bi bi-record-circle mr-1" aria-hidden="true" />
              Sedang merekam
            </span>
          )}
          <i className={`bi ${expanded ? "bi-chevron-up" : "bi-chevron-down"} text-[#65828B]`} aria-hidden="true" />
          </span>
        </button>
        {expanded && <div>
        {cameraActive && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="mt-3 aspect-video w-full rounded-xl bg-black object-contain"
          />
        )}

        {isPreparingMedia && (
          <p className="mt-3 text-xs text-[#65828B]" role="status">
            Menghubungkan kamera dan mikrofon...
          </p>
        )}

        {cameraActive && !videoDocumentationEnabled && (
          <p className="mt-3 text-xs text-[#65828B]">
            Pratinjau kamera aktif. Video dan suara tidak direkam.
          </p>
        )}

        {!cameraActive && !mediaError && (
          <p className="mt-3 text-xs text-[#65828B]">
            Kamera telah dimatikan. Aktivitas tetap dapat dilanjutkan.
          </p>
        )}

        {mediaError && (
          <p
            className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
            role="alert"
          >
            {mediaError}
          </p>
        )}

        {cameraActive && (
          <button
            type="button"
            onClick={onStopMedia}
            className="mt-4 min-h-10 rounded-xl border border-[#DCEBF0] px-4 py-2 text-xs font-semibold text-[#65828B] transition hover:bg-[#F7FBFC]"
          >
            Matikan kamera dan hentikan perekaman
          </button>
        )}
        </div>}
      </section>
    );
  }

  if (!cameraEnabled && !videoDocumentationEnabled && !recordingUrl && !mediaError) {
    return null;
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#DCEBF0] bg-white p-4 sm:p-5">
      <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="flex w-full items-center justify-between text-left text-sm font-bold text-[#0C3846]">
        Lihat hasil dokumentasi
        <i className={`bi ${expanded ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
      </button>
      {expanded && <div>
      {mediaError && (
        <p
          className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
          role="alert"
        >
          {mediaError}
        </p>
      )}

      {recordingUrl && (
        <>
          <video
            src={recordingUrl}
            controls
            playsInline
            className="mt-3 aspect-video max-h-[360px] w-full rounded-xl bg-black object-contain"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a
              href={recordingUrl}
              download={recordingFileName}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#2A7387]"
            >
              <i className="bi bi-download" aria-hidden="true" />
              Unduh rekaman
            </a>

            <button
              type="button"
              onClick={onClearRecording}
              className="min-h-11 rounded-xl border border-[#DCEBF0] px-5 py-2 text-sm font-semibold text-[#65828B] transition hover:bg-[#F7FBFC]"
            >
              Hapus rekaman sementara
            </button>
          </div>

          <p className="mt-3 text-xs leading-5 text-[#65828B]">
            Unduh rekaman dalam lima menit. Data sementara otomatis dihapus
            setelah periode tersebut atau ketika halaman ditinggalkan.
          </p>
        </>
      )}

      {videoDocumentationEnabled && !recordingUrl && isRecording && (
        <p className="mt-3 text-xs leading-5 text-[#65828B]" role="status">
          Rekaman sedang diselesaikan...
        </p>
      )}

      {videoDocumentationEnabled &&
        !recordingUrl &&
        recordingReady &&
        !mediaError && (
          <p className="mt-3 text-xs leading-5 text-[#65828B]">
            Tidak ada berkas rekaman yang tersedia untuk sesi ini.
          </p>
        )}

      {cameraEnabled && !videoDocumentationEnabled && (
        <p className="mt-3 text-xs leading-5 text-[#65828B]">
          Kamera hanya digunakan untuk pratinjau. Tidak ada video atau suara
          yang direkam.
        </p>
      )}
      </div>}
    </section>
  );
}
