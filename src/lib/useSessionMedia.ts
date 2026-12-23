
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefCallback } from "react";

const RECORDING_MAX_AGE = 5 * 60 * 1000; // PERUBAHAN: rekaman sementara kedaluwarsa setelah lima menit.

export function useSessionMedia() {
  const [cameraEnabled, setCameraEnabledState] = useState(false);
  const [videoDocumentationEnabled, setVideoDocumentationEnabledState] =
    useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparingMedia, setIsPreparingMedia] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [recordingReady, setRecordingReady] = useState(false);
  const [recordingMimeType, setRecordingMimeType] = useState("video/webm");
  const [mediaError, setMediaError] = useState("");

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const recordingUrlRef = useRef<string | null>(null);

  const cleanupTimerRef = useRef<number | null>(null);
  const recordingGenerationRef = useRef(0);
  const startingRef = useRef(false);
  const mountedRef = useRef(false);

  // PERUBAHAN: dokumentasi video membutuhkan kamera.
  const setCameraEnabled = useCallback((enabled: boolean) => {
    setCameraEnabledState(enabled);

    if (!enabled) {
      setVideoDocumentationEnabledState(false);
    }
  }, []);

  // PERUBAHAN: memilih dokumentasi video sekaligus mengaktifkan pilihan kamera.
  const setVideoDocumentationEnabled = useCallback((enabled: boolean) => {
    setVideoDocumentationEnabledState(enabled);

    if (enabled) {
      setCameraEnabledState(true);
    }
  }, []);

  // PERUBAHAN: membersihkan URL, timer, dan data rekaman sementara.
  const clearRecording = useCallback(() => {
    recordingGenerationRef.current += 1;

    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }

    if (recordingUrlRef.current) {
      URL.revokeObjectURL(recordingUrlRef.current);
      recordingUrlRef.current = null;
    }

    chunksRef.current = [];

    setRecordingUrl(null);
    setRecordingMimeType("video/webm");
    setRecordingReady(false);
    setIsRecording(false);
  }, []);

  // PERUBAHAN: menghubungkan elemen video ke stream kamera.
  const videoRef: RefCallback<HTMLVideoElement> = useCallback((element) => {
    videoElementRef.current = element;

    if (!element || !streamRef.current) return;

    element.srcObject = streamRef.current;

    void element.play().catch(() => {
      setMediaError("Pratinjau kamera tidak dapat ditampilkan.");
    });
  }, []);

  // PERUBAHAN: memulai kamera setelah tindakan eksplisit pengguna.
  const startSessionMedia = useCallback(async (): Promise<boolean> => {
    if (startingRef.current) return false;

    clearRecording();
    setMediaError("");

    if (!cameraEnabled && !videoDocumentationEnabled) {
      return true;
    }

    if (
      typeof window === "undefined" ||
      !window.isSecureContext ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setMediaError(
        "Kamera memerlukan HTTPS atau localhost dan browser yang mendukung akses media.",
      );
      return false;
    }

    startingRef.current = true;
    setIsPreparingMedia(true);

    try {
      // PERUBAHAN: mikrofon hanya diminta apabila dokumentasi video dipilih.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: videoDocumentationEnabled
          ? {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            }
          : false,
      });

      // PERUBAHAN: hentikan stream jika komponen sudah dilepas saat izin diproses.
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      streamRef.current = stream;
      setCameraActive(true);

      if (videoElementRef.current) {
        videoElementRef.current.srcObject = stream;

        void videoElementRef.current.play().catch(() => {
          setMediaError("Pratinjau kamera tidak dapat ditampilkan.");
        });
      }

      if (videoDocumentationEnabled) {
        // PERUBAHAN: aktivitas tetap berjalan jika MediaRecorder tidak tersedia.
        if (typeof MediaRecorder === "undefined") {
          setMediaError(
            "Browser tidak mendukung MediaRecorder. Kamera tetap aktif tanpa dokumentasi video.",
          );
          setRecordingReady(true);
          return true;
        }

        try {
          const supportedMimeTypes = [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm",
            "video/mp4",
          ];

          const selectedMimeType = supportedMimeTypes.find((type) =>
            MediaRecorder.isTypeSupported(type),
          );

          const recorder = new MediaRecorder(
            stream,
            selectedMimeType
              ? {
                  mimeType: selectedMimeType,
                  videoBitsPerSecond: 700_000,
                  audioBitsPerSecond: 64_000,
                }
              : {
                  videoBitsPerSecond: 700_000,
                  audioBitsPerSecond: 64_000,
                },
          );

          const currentGeneration = recordingGenerationRef.current;

          recorderRef.current = recorder;
          chunksRef.current = [];

          recorder.ondataavailable = (event: BlobEvent) => {
            if (
              currentGeneration === recordingGenerationRef.current &&
              event.data.size > 0
            ) {
              chunksRef.current.push(event.data);
            }
          };

          // PERUBAHAN: hasil rekaman dibuat menjadi Blob lokal, bukan dikirim ke server.
          recorder.onstop = () => {
            if (currentGeneration !== recordingGenerationRef.current) return;

            const finalMimeType = recorder.mimeType || "video/webm";
            const videoBlob = new Blob(chunksRef.current, {
              type: finalMimeType,
            });

            chunksRef.current = [];

            if (videoBlob.size > 0) {
              if (recordingUrlRef.current) {
                URL.revokeObjectURL(recordingUrlRef.current);
              }

              const nextUrl = URL.createObjectURL(videoBlob);
              recordingUrlRef.current = nextUrl;

              setRecordingUrl(nextUrl);
              setRecordingMimeType(videoBlob.type || finalMimeType);

              // PERUBAHAN: hapus rekaman sementara otomatis setelah lima menit.
              cleanupTimerRef.current = window.setTimeout(() => {
                if (recordingUrlRef.current !== nextUrl) return;

                URL.revokeObjectURL(nextUrl);
                recordingUrlRef.current = null;
                cleanupTimerRef.current = null;

                if (mountedRef.current) {
                  setRecordingUrl(null);
                  setRecordingReady(true);
                }
              }, RECORDING_MAX_AGE);
            } else {
              setMediaError("Rekaman tidak menghasilkan data video.");
            }

            recorderRef.current = null;
            setIsRecording(false);
            setRecordingReady(true);
          };

          recorder.onerror = () => {
            setMediaError("Terjadi gangguan ketika merekam sesi.");
          };

          // PERUBAHAN: potongan data dikumpulkan setiap satu detik.
          recorder.start(1000);
          setIsRecording(true);
          setRecordingReady(false);
        } catch (error) {
          // PERUBAHAN: kamera tetap dapat digunakan apabila proses perekaman gagal.
          const message =
            error instanceof Error
              ? error.message
              : "MediaRecorder tidak dapat dimulai.";

          setMediaError(
            `Kamera aktif, tetapi dokumentasi video gagal dimulai: ${message}`,
          );
          setRecordingReady(true);
        }
      }

      return true;
    } catch (error) {
      // PERUBAHAN: hentikan seluruh track jika izin atau akses kamera gagal.
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (videoElementRef.current) {
        videoElementRef.current.srcObject = null;
      }

      if (mountedRef.current) {
        setCameraActive(false);
        setRecordingReady(videoDocumentationEnabled);
        setMediaError(getMediaErrorMessage(error));
      }

      return false;
    } finally {
      startingRef.current = false;

      if (mountedRef.current) {
        setIsPreparingMedia(false);
      }
    }
  }, [cameraEnabled, videoDocumentationEnabled, clearRecording]);

  // PERUBAHAN: menghentikan perekaman dan akses perangkat ketika sesi berakhir.
  const stopSessionMedia = useCallback(async () => {
    const recorder = recorderRef.current;

    // PERUBAHAN: minta data terakhir dan tunggu finalisasi MediaRecorder
    // sebelum menghentikan track agar rekaman mencakup seluruh sesi.
    if (recorder && recorder.state !== "inactive") {
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };

        recorder.addEventListener("stop", finish, { once: true });

        try {
          if (recorder.state === "recording") recorder.requestData();
          recorder.stop();
        } catch {
          recorder.removeEventListener("stop", finish);
          finish();
        }

        // PERUBAHAN: fallback mencegah proses berhenti tanpa batas.
        window.setTimeout(finish, 3000);
      });
    } else if (videoDocumentationEnabled && !recordingUrlRef.current) {
      setRecordingReady(true);
    }

    // PERUBAHAN: perangkat dihentikan setelah data rekaman difinalisasi.
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoElementRef.current) {
      videoElementRef.current.srcObject = null;
    }

    setCameraActive(false);
    setIsRecording(false);
  }, [videoDocumentationEnabled]);


  useEffect(() => {
    mountedRef.current = true;

    const releaseResources = () => {
      recordingGenerationRef.current += 1;

      const recorder = recorderRef.current;

      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;

        if (recorder.state !== "inactive") {
          try {
            recorder.stop();
          } catch {
            // PERUBAHAN: lanjutkan pembersihan jika recorder gagal dihentikan.
          }
        }
      }

      recorderRef.current = null;

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (videoElementRef.current) {
        videoElementRef.current.srcObject = null;
      }

      if (recordingUrlRef.current) {
        URL.revokeObjectURL(recordingUrlRef.current);
        recordingUrlRef.current = null;
      }

      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
        cleanupTimerRef.current = null;
      }

      chunksRef.current = [];
    };

    window.addEventListener("pagehide", releaseResources);

    return () => {
      mountedRef.current = false;
      window.removeEventListener("pagehide", releaseResources);
      releaseResources();
    };
  }, []);

  // PERUBAHAN: pilih ekstensi berdasarkan MIME type aktual dari browser.
  const recordingFileName = recordingMimeType.includes("mp4")
    ? "caraka-dokumentasi.mp4"
    : "caraka-dokumentasi.webm";

  return {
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
  };
}

function getMediaErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Izin kamera atau mikrofon ditolak. Aktivitas tetap dapat dilanjutkan tanpa kamera.";
      case "NotFoundError":
        return "Kamera atau mikrofon tidak ditemukan pada perangkat.";
      case "NotReadableError":
        return "Kamera atau mikrofon sedang digunakan aplikasi lain.";
      case "OverconstrainedError":
        return "Pengaturan kamera tidak didukung oleh perangkat.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Kamera atau mikrofon tidak dapat diakses. Aktivitas tetap dapat dilanjutkan.";
}
