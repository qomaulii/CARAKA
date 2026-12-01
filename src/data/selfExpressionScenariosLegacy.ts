
import scenarioBank from "@/data/selfExpressionScenarios.json";
import { SELF_EXPRESSION_SCENARIOS as LEGACY_SCENARIOS } from "@/data/selfExpressionScenariosLegacy";

import type {
  SelfExpressionScenario,
  SelfExpressionScenarioAgeBand,
  SelfExpressionGrade,
} from "@/lib/selfExpressionTypes";

// PERUBAHAN: bentuk data mentah dari JSON.
type RawScenario = Omit<SelfExpressionScenario, "questions"> & {
  questions: string[];
};

// PERUBAHAN: membaca data JSON sebagai data skenario mentah.
const rawScenarios = scenarioBank as unknown as RawScenario[];

// PERUBAHAN: memastikan setiap skenario memiliki tepat tiga pertanyaan.
function normalizeScenario(
  scenario: RawScenario,
): SelfExpressionScenario {
  if (scenario.questions.length !== 3) {
    throw new Error(
      `Skenario ${scenario.id} harus memiliki tepat tiga pertanyaan.`,
    );
  }

  return {
    ...scenario,
    questions: [
      scenario.questions[0],
      scenario.questions[1],
      scenario.questions[2],
    ],
  };
}

// PERUBAHAN: gabungkan data baru dan data lama selama migrasi.
export const SELF_EXPRESSION_SCENARIOS: SelfExpressionScenario[] = [
  ...LEGACY_SCENARIOS,
  ...rawScenarios.map(normalizeScenario),
];

export function getSelfExpressionAgeBand(
  grade: SelfExpressionGrade,
): SelfExpressionScenarioAgeBand {
  return grade <= 4 ? "kelas-3-4" : "kelas-5-6";
}
