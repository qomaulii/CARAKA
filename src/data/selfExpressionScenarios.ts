
import scenarioBank from "@/data/selfExpressionScenarios.json";

import type {
  SelfExpressionComplexity,
  SelfExpressionGrade,
  SelfExpressionScenario,
  SelfExpressionScenarioAgeBand,
  SelfExpressionVisualCategory,
} from "@/lib/selfExpressionTypes";

// Struktur mentah yang digunakan dalam berkas JSON.
interface RawScenarioSeed {
  id: string;
  grade: SelfExpressionGrade;
  title: string;
  complexity: SelfExpressionComplexity;
  situation: string;
  focus: string;
  visualCategory: SelfExpressionVisualCategory;
  keywords: string[];
  acceptable: string[];
  unsafe: string[];
  safeAlternative: string;
}

// Target bank: 50 skenario untuk setiap kelas.
const EXPECTED_DISTRIBUTION: Record<
  SelfExpressionGrade,
  Record<SelfExpressionComplexity, number>
> = {
  3: { simple: 15, medium: 20, complex: 15 },
  4: { simple: 15, medium: 20, complex: 15 },
  5: { simple: 15, medium: 20, complex: 15 },
  6: { simple: 15, medium: 20, complex: 15 },
};

const VALID_VISUAL_CATEGORIES: SelfExpressionVisualCategory[] = [
  "friendship",
  "school",
  "family",
  "environment",
  "responsibility",
  "cooperation",
  "honesty",
  "digital",
  "safety",
  "community",
];

// JSON diubah ke tipe data yang digunakan aplikasi.
const rawScenarios = scenarioBank as unknown as RawScenarioSeed[];

// Validasi dijalankan ketika modul dimuat agar data yang keliru
// tidak diam-diam digunakan oleh fitur Self-Expression.
function validateScenarioBank(scenarios: RawScenarioSeed[]): void {
  if (!Array.isArray(scenarios)) {
    throw new Error("Bank Self-Expression harus berbentuk array JSON.");
  }

  if (scenarios.length !== 200) {
    throw new Error(
      `Jumlah skenario tidak sesuai. Ditemukan ${scenarios.length}, seharusnya 200.`,
    );
  }

  const scenarioIds = new Set<string>();

  for (const [index, scenario] of scenarios.entries()) {
    const location = `Indeks JSON ${index}`;

    if (!scenario.id?.trim()) {
      throw new Error(`${location}: ID skenario kosong.`);
    }

    if (scenarioIds.has(scenario.id)) {
      throw new Error(`ID skenario duplikat ditemukan: ${scenario.id}.`);
    }

    scenarioIds.add(scenario.id);

    if (![3, 4, 5, 6].includes(scenario.grade)) {
      throw new Error(`${location}: kelas harus bernilai 3, 4, 5, atau 6.`);
    }

    if (!scenario.title?.trim()) {
      throw new Error(`${location}: judul skenario kosong.`);
    }

    if (!scenario.situation?.trim()) {
      throw new Error(`${location}: situasi skenario kosong.`);
    }

    if (!scenario.focus?.trim()) {
      throw new Error(`${location}: fokus skenario kosong.`);
    }

    if (!scenario.safeAlternative?.trim()) {
      throw new Error(`${location}: alternatif tindakan aman kosong.`);
    }

    if (!VALID_VISUAL_CATEGORIES.includes(scenario.visualCategory)) {
      throw new Error(
        `${location}: kategori visual tidak valid pada ${scenario.id}.`,
      );
    }

    if (!["simple", "medium", "complex"].includes(scenario.complexity)) {
      throw new Error(
        `${location}: kompleksitas tidak valid pada ${scenario.id}.`,
      );
    }

    const validStringArray = (items: string[]): boolean =>
      Array.isArray(items) &&
      items.length > 0 &&
      items.every(
        (item) => typeof item === "string" && item.trim().length > 0,
      );

    if (
      !validStringArray(scenario.keywords) ||
      !validStringArray(scenario.acceptable) ||
      !validStringArray(scenario.unsafe)
    ) {
      throw new Error(
        `${location}: keywords, acceptable, atau unsafe tidak valid pada ${scenario.id}.`,
      );
    }
  }

  // Memastikan setiap kelas memiliki 50 skenario dengan distribusi 15/20/15.
  for (const grade of [3, 4, 5, 6] as const) {
    const gradeScenarios = scenarios.filter(
      (scenario) => scenario.grade === grade,
    );

    if (gradeScenarios.length !== 50) {
      throw new Error(
        `Kelas ${grade} memiliki ${gradeScenarios.length} skenario, seharusnya 50.`,
      );
    }

    for (const complexity of [
      "simple",
      "medium",
      "complex",
    ] as const) {
      const actualCount = gradeScenarios.filter(
        (scenario) => scenario.complexity === complexity,
      ).length;

      const expectedCount = EXPECTED_DISTRIBUTION[grade][complexity];

      if (actualCount !== expectedCount) {
        throw new Error(
          `Kelas ${grade}, ${complexity}: ditemukan ${actualCount}, seharusnya ${expectedCount}.`,
        );
      }
    }
  }
}

// Konversi kelas menjadi kelompok usia skenario.
function getAgeBandFromGrade(
  grade: SelfExpressionGrade,
): SelfExpressionScenarioAgeBand {
  return grade <= 4 ? "kelas-3-4" : "kelas-5-6";
}

// Mengubah satu objek JSON menjadi skenario yang siap digunakan aplikasi.
function buildScenario(seed: RawScenarioSeed): SelfExpressionScenario {
  const questions: [string, string, string] = [
    `Bagaimana perasaan atau pendapatmu ketika menghadapi ${seed.focus}?`,
    "Apa yang akan kamu lakukan jika berada dalam situasi tersebut?",
    "Mengapa kamu memilih tindakan itu?",
  ];

  return {
    id: seed.id,
    title: seed.title,
    grade: seed.grade,
    ageBand: getAgeBandFromGrade(seed.grade),
    complexity: seed.complexity,
    situation: seed.situation,
    questions,
    scenarioKeywords: seed.keywords,
    guidancePrompts: [
      `Perhatikan keadaan yang terjadi dalam situasi ${seed.focus}.`,
      "Pikirkan tindakan yang dapat dilakukan dengan mempertimbangkan keadaan dan orang-orang yang terlibat.",
      "Jelaskan alasan pilihanmu serta dampak yang ingin kamu capai.",
    ],
    visualCategory: seed.visualCategory,

    // Panduan evaluasi menilai tindakan dan alasan, bukan benar atau salahnya pendapat pribadi.
    evaluationGuide: {
      acceptableActionTerms: seed.acceptable,
      unsafeActionTerms: seed.unsafe,
      safeAlternative: seed.safeAlternative,
      constructiveFeedback:
        `Pilihanmu menunjukkan perhatian terhadap ${seed.focus}. Kamu juga sudah memberikan alasan atas tindakan yang dipilih.`,
      improvementFeedback:
        "Kamu sudah menyampaikan pendapat. Coba jelaskan tindakan yang akan kamu lakukan dan tambahkan alasan yang mendukung pilihanmu.",
      safetyFeedback:
        `Pilihan tindakan tersebut perlu dipertimbangkan kembali karena dapat merugikan atau membahayakan. ${seed.safeAlternative}`,
    },
  };
}

// Validasi sebelum bank data diekspor ke komponen aplikasi.
validateScenarioBank(rawScenarios);

// Skenario aktif hanya berasal dari JSON, tanpa penggabungan data legacy.
export const SELF_EXPRESSION_SCENARIOS: SelfExpressionScenario[] =
  rawScenarios.map(buildScenario);

// Fungsi ini tetap diekspor agar kompatibel dengan pemanggil yang sudah ada.
export function getSelfExpressionAgeBand(
  grade: SelfExpressionGrade,
): SelfExpressionScenarioAgeBand {
  return getAgeBandFromGrade(grade);
}
