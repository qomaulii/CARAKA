
"use client";

// PERUBAHAN: mesin FER lokal menggunakan MediaPipe dan ONNX Runtime Web.

export const FACIAL_EXPRESSION_LABELS = [
  "angry",
  "disgust",
  "fearful",
  "happy",
  "neutral",
  "sad",
  "surprised",
] as const;

export type FacialExpressionLabel =
  (typeof FACIAL_EXPRESSION_LABELS)[number];

export interface FacialExpressionPrediction {
  label: FacialExpressionLabel;
  modelScore: number;
  scores: Record<FacialExpressionLabel, number>;
  timestampMs: number;
}

export interface FacialExpressionEngine {
  predict(
    video: HTMLVideoElement,
    timestampMs: number,
  ): Promise<FacialExpressionPrediction | null>;
  close(): Promise<void>;
}

const MODEL_URL =
  "/models/facial_expression_recognition_mobilefacenet_2022july.onnx";

const LANDMARKER_URL = "/models/face_landmarker.task";

const INPUT_WIDTH = 112;
const INPUT_HEIGHT = 112;

// PERUBAHAN: titik standar mengikuti model FER OpenCV Zoo.
const REFERENCE_LANDMARKS = [
  { x: 38.2946, y: 51.6963 },
  { x: 73.5318, y: 51.5014 },
  { x: 56.0252, y: 71.7366 },
  { x: 41.5493, y: 92.3655 },
  { x: 70.7299, y: 92.2041 },
] as const;

// PERUBAHAN: area landmark mata MediaPipe untuk menghitung titik tengah.
const EYE_A_INDICES = [33, 133] as const;
const EYE_B_INDICES = [263, 362] as const;

// PERUBAHAN: landmark hidung dan sudut mulut.
const NOSE_INDEX = 1;
const MOUTH_INDICES = [61, 291] as const;

interface Point2D {
  x: number;
  y: number;
}

interface SimilarityTransform {
  a: number;
  b: number;
  tx: number;
  ty: number;
}

// PERUBAHAN: membuat titik tengah dari dua landmark.
function midpoint(a: Point2D, b: Point2D): Point2D {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

// PERUBAHAN: menyusun lima titik wajah berdasarkan posisi horizontal.
// Urutan mengikuti referensi OpenCV: mata kiri gambar, mata kanan gambar,
// ujung hidung, sudut mulut kiri gambar, dan sudut mulut kanan gambar.
function extractFiveLandmarks(
  landmarks: Array<{ x: number; y: number }>,
  width: number,
  height: number,
): Point2D[] | null {
  const requiredIndices = [
    ...EYE_A_INDICES,
    ...EYE_B_INDICES,
    NOSE_INDEX,
    ...MOUTH_INDICES,
  ];

  if (
    requiredIndices.some(
      (index) => !landmarks[index] ||
        !Number.isFinite(landmarks[index].x) ||
        !Number.isFinite(landmarks[index].y),
    )
  ) {
    return null;
  }

  const toPixel = (index: number): Point2D => ({
    x: landmarks[index].x * width,
    y: landmarks[index].y * height,
  });

  const eyeA = midpoint(
    toPixel(EYE_A_INDICES[0]),
    toPixel(EYE_A_INDICES[1]),
  );

  const eyeB = midpoint(
    toPixel(EYE_B_INDICES[0]),
    toPixel(EYE_B_INDICES[1]),
  );

  const eyes = [eyeA, eyeB].sort((a, b) => a.x - b.x);

  const mouthA = toPixel(MOUTH_INDICES[0]);
  const mouthB = toPixel(MOUTH_INDICES[1]);

  const mouth = [mouthA, mouthB].sort((a, b) => a.x - b.x);

  return [
    eyes[0],
    eyes[1],
    toPixel(NOSE_INDEX),
    mouth[0],
    mouth[1],
  ];
}

// PERUBAHAN: estimasi transformasi kemiripan nonreflektif.
// Mengikuti prinsip penyelarasan lima landmark OpenCV Zoo.
function estimateSimilarityTransform(
  source: Point2D[],
  destination: readonly Point2D[],
): SimilarityTransform | null {
  if (source.length !== 5 || destination.length !== 5) {
    return null;
  }

  const sourceCenter = source.reduce(
    (sum, point) => ({
      x: sum.x + point.x / source.length,
      y: sum.y + point.y / source.length,
    }),
    { x: 0, y: 0 },
  );

  const destinationCenter = destination.reduce(
    (sum, point) => ({
      x: sum.x + point.x / destination.length,
      y: sum.y + point.y / destination.length,
    }),
    { x: 0, y: 0 },
  );

  let denominator = 0;
  let numeratorA = 0;
  let numeratorB = 0;

  for (let index = 0; index < source.length; index += 1) {
    const src = source[index];
    const dst = destination[index];

    const x = src.x - sourceCenter.x;
    const y = src.y - sourceCenter.y;
    const u = dst.x - destinationCenter.x;
    const v = dst.y - destinationCenter.y;

    denominator += x * x + y * y;
    numeratorA += x * u + y * v;
    numeratorB += x * v - y * u;
  }

  if (denominator < 0.000001) {
    return null;
  }

  const a = numeratorA / denominator;
  const b = numeratorB / denominator;

  const transform: SimilarityTransform = {
    a,
    b,
    tx:
      destinationCenter.x -
      a * sourceCenter.x +
      b * sourceCenter.y,
    ty:
      destinationCenter.y -
      b * sourceCenter.x -
      a * sourceCenter.y,
  };

  if (
    !Number.isFinite(transform.a) ||
    !Number.isFinite(transform.b) ||
    !Number.isFinite(transform.tx) ||
    !Number.isFinite(transform.ty)
  ) {
    return null;
  }

  return transform;
}

// PERUBAHAN: menyelaraskan wajah ke bidang 112 × 112 piksel.
function alignFace(
  video: HTMLVideoElement,
  landmarks: Point2D[],
): ImageData | null {
  const transform = estimateSimilarityTransform(
    landmarks,
    REFERENCE_LANDMARKS,
  );

  if (!transform) {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = INPUT_WIDTH;
  canvas.height = INPUT_HEIGHT;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error("Canvas tidak dapat digunakan untuk preprocessing FER.");
  }

  context.clearRect(0, 0, INPUT_WIDTH, INPUT_HEIGHT);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  // PERUBAHAN: transformasi memetakan koordinat video ke koordinat model.
  context.setTransform(
    transform.a,
    transform.b,
    -transform.b,
    transform.a,
    transform.tx,
    transform.ty,
  );

  context.drawImage(
    video,
    0,
    0,
    video.videoWidth,
    video.videoHeight,
  );

  context.setTransform(1, 0, 0, 1, 0, 0);

  return context.getImageData(
    0,
    0,
    INPUT_WIDTH,
    INPUT_HEIGHT,
  );
}

// PERUBAHAN: preprocessing RGB ke tensor NCHW float32.
// Normalisasi sesuai referensi OpenCV: (pixel / 255 - 0.5) / 0.5.
function createInputTensorData(imageData: ImageData): Float32Array {
  const pixelCount = INPUT_WIDTH * INPUT_HEIGHT;
  const tensorData = new Float32Array(pixelCount * 3);
  const pixels = imageData.data;

  for (let index = 0; index < pixelCount; index += 1) {
    const pixelOffset = index * 4;

    tensorData[index] = pixels[pixelOffset] / 127.5 - 1;
    tensorData[pixelCount + index] =
      pixels[pixelOffset + 1] / 127.5 - 1;
    tensorData[pixelCount * 2 + index] =
      pixels[pixelOffset + 2] / 127.5 - 1;
  }

  return tensorData;
}

// PERUBAHAN: softmax untuk memperoleh skor relatif tujuh keluaran model.
// Skor ini bukan probabilitas psikologis atau bukti emosi sebenarnya.
function calculateScores(
  values: number[],
): Record<FacialExpressionLabel, number> {
  const maximum = Math.max(...values);
  const exponentials = values.map((value) =>
    Math.exp(value - maximum),
  );
  const total = exponentials.reduce((sum, value) => sum + value, 0);

  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Keluaran model FER tidak valid.");
  }

  return Object.fromEntries(
    FACIAL_EXPRESSION_LABELS.map((label, index) => [
      label,
      exponentials[index] / total,
    ]),
  ) as Record<FacialExpressionLabel, number>;
}

// PERUBAHAN: inisialisasi MediaPipe dan ONNX Runtime secara lokal.
export async function createFacialExpressionEngine(): Promise<FacialExpressionEngine> {
  if (typeof window === "undefined") {
    throw new Error("FER hanya dapat dijalankan di browser.");
  }

  const [{ FilesetResolver, FaceLandmarker }, ort] =
    await Promise.all([
      import("@mediapipe/tasks-vision"),
      import("onnxruntime-web"),
    ]);

  // PERUBAHAN: gunakan aset WASM lokal, tanpa mengambil runtime dari CDN.
  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = 1;

  const vision = await FilesetResolver.forVisionTasks(
    "/mediapipe/wasm",
  );

  const faceLandmarker = await FaceLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath: LANDMARKER_URL,
        delegate: "CPU",
      },
      runningMode: "VIDEO",
      numFaces: 1,
      minFaceDetectionConfidence: 0.5,
      minFacePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: false,
    },
  );

  try {
    const session = await ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "all",
    });

    // PERUBAHAN: validasi nama input dan output terhadap model resmi.
    if (!session.inputNames.includes("data")) {
      throw new Error("Input model FER tidak memiliki nama 'data'.");
    }

    if (!session.outputNames.includes("label")) {
      throw new Error("Output model FER tidak memiliki nama 'label'.");
    }

    let lastTimestampMs = -1;
    let isClosed = false;

    return {
      async predict(video, timestampMs) {
        if (isClosed) {
          throw new Error("Mesin FER sudah dihentikan.");
        }

        if (
          video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          video.videoWidth <= 0 ||
          video.videoHeight <= 0
        ) {
          return null;
        }

        const safeTimestamp = Math.max(
          Math.floor(timestampMs),
          lastTimestampMs + 1,
        );

        lastTimestampMs = safeTimestamp;

        // PERUBAHAN: deteksi landmark dari frame video aktif.
        const detection = faceLandmarker.detectForVideo(
          video,
          safeTimestamp,
        );

        const faceLandmarks = detection.faceLandmarks[0];

        if (!faceLandmarks || faceLandmarks.length < 292) {
          return null;
        }

        const fivePoints = extractFiveLandmarks(
          faceLandmarks,
          video.videoWidth,
          video.videoHeight,
        );

        if (!fivePoints) {
          return null;
        }

        const alignedImage = alignFace(video, fivePoints);

        if (!alignedImage) {
          return null;
        }

        const tensorData = createInputTensorData(alignedImage);

        // PERUBAHAN: susun tensor input sesuai format NCHW model.
        const inputTensor = new ort.Tensor(
          "float32",
          tensorData,
          [1, 3, INPUT_HEIGHT, INPUT_WIDTH],
        );

        const output = await session.run({
          data: inputTensor,
        });

        const outputTensor = output.label;
        const rawScores = Array.from(
          outputTensor.data as Float32Array,
        );

        if (
          rawScores.length !== FACIAL_EXPRESSION_LABELS.length ||
          rawScores.some((value) => !Number.isFinite(value))
        ) {
          throw new Error("Dimensi keluaran model FER tidak sesuai.");
        }

        const scores = calculateScores(rawScores);

        const bestIndex = scores
          ? FACIAL_EXPRESSION_LABELS.reduce(
              (best, label, index) =>
                scores[label] > scores[
                  FACIAL_EXPRESSION_LABELS[best]
                ]
                  ? index
                  : best,
              0,
            )
          : 0;

        const label = FACIAL_EXPRESSION_LABELS[bestIndex];

        return {
          label,
          modelScore: scores[label],
          scores,
          timestampMs: safeTimestamp,
        };
      },

      async close() {
        if (isClosed) return;

        isClosed = true;
        faceLandmarker.close();
        await session.release();
      },
    };
  } catch (error) {
    faceLandmarker.close();
    throw error;
  }
}
