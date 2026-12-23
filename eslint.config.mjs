
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  {
    ignores: [".agents/**"], // PERUBAHAN: Abaikan folder skill dari pemeriksaan ESLint.
  },
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    // Pengaturan bawaan Next.js.
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // PERUBAHAN: abaikan aset runtime ONNX Runtime Web.
    "public/ort/**",

    // PERUBAHAN: abaikan aset WASM MediaPipe.
    "public/mediapipe/wasm/**",
  ]),
]);

export default eslintConfig;
