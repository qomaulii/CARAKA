
import { getUserScopedStorageKey } from "./userScopedStorage";
import type {
  SelfExpressionComplexity,
  SelfExpressionIndicators,
  SelfExpressionProfile,
  SelfExpressionScenario,
  SelfExpressionSessionRecord,
  SelfExpressionEvaluationResult,
  SelfExpressionEvaluationStatus,
} from "@/lib/selfExpressionTypes";

interface SelfExpressionRuleCondition {
  elapsedSecondsAtLeast?: number;
  wordCountBelow?: number;
  minScenarioRelevance?: number;
  requiredDimensions?: number;
  maxDimensionsForLow?: number;
  consecutiveSessions?: number;
}

interface SelfExpressionRule {
  id: string;
  condition: SelfExpressionRuleCondition;
  action: string;
}

// Tabel aturan adaptif khusus Self-Expression (terpisah dari Creativity).
export const SELF_EXPRESSION_ADAPTIVE_RULES: SelfExpressionRule[] = [
  {
    id: "GUIDE_INCOMPLETE_RESPONSE",
    condition: { elapsedSecondsAtLeast: 90, wordCountBelow: 8 },
    action:
      "Tampilkan pertanyaan pemandu perasaan, pilihan tindakan, dan alasan jika respons masih singkat atau belum lengkap.",
  },
  {
    id: "INCREASE_SCENARIO_COMPLEXITY",
    condition: { minScenarioRelevance: 1, requiredDimensions: 3 },
    action:
      "Naikkan kompleksitas skenario satu tingkat jika jawaban terkait skenario dan memuat perasaan/opini, tindakan, serta alasan.",
  },
  {
    id: "SIMPLIFY_AFTER_REPEATED_INCOMPLETE",
    condition: { maxDimensionsForLow: 1, consecutiveSessions: 2 },
    action:
      "Turunkan kompleksitas skenario satu tingkat jika indikator kelengkapan rendah pada dua sesi berturut-turut.",
  },
  {
    id: "MAINTAIN_SCENARIO_COMPLEXITY",
    condition: {},
    action:
      "Pertahankan tingkat kompleksitas skenario saat kriteria naik atau turun belum terpenuhi.",
  },
];

const PROFILE_STORAGE_PREFIX = "self-expression:profile:v1:";
const CURRENT_PROFILE_KEY = "self-expression:profile:v2:general";
const SESSION_STORAGE_KEY = "self-expression:sessions:v1";
const MAX_STORED_SESSIONS = 30;
const COMPLEXITY_ORDER: SelfExpressionComplexity[] = [
  "simple",
  "medium",
  "complex",
];

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("id-ID")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function looseNormalize(value: string): string {
  return normalizeText(value).replace(/-/g, " ").replace(/\s+/g, " ").trim();
}

const FEELING_TERMS = [
  "sedih",
  "kesepian",
  "gembira",
  "girang",
  "senang",
  "bahagia",
  "kecewa",
  "bingung",
  "cemas",
  "khawatir",
  "takut",
  "malu",
  "marah",
  "kesal",
  "sebal",
  "jengkel",
  "gugup",
  "kaget",
  "terkejut",
  "panik",
  "lega",
  "bangga",
  "terharu",
  "prihatin",
  "kasihan",
  "iba",
  "bersalah",
  "sakit hati",
  "diabaikan",
  "tidak dihargai",
  "tidak diterima",
  "tidak nyaman",
  "tidak enak hati",
  "merasa sendirian",
];

const OPINION_TERMS = [
  "menurutku",
  "menurut saya",
  "menurut aku",
  "pendapatku",
  "pendapat saya",
  "pendapat aku",
  "saya berpendapat",
  "aku berpendapat",
  "saya pikir",
  "aku pikir",
  "kupikir",
  "saya kira",
  "aku kira",
  "saya rasa",
  "aku rasa",
  "kurasa",
  "bagi saya",
  "bagi aku",
  "saya setuju",
  "aku setuju",
  "saya tidak setuju",
  "aku tidak setuju",
  "saya kurang setuju",
  "aku kurang setuju",
  "saya beranggapan",
  "aku beranggapan",
  "sebaiknya",
  "seharusnya",
  "lebih baik",
];

const REASON_TERMS = [
  "karena",
  "karna", // PERUBAHAN: variasi ejaan lisan yang umum.
  "soalnya",
  "supaya",
  "agar",
  "sebab",
  "alasannya",
  "alasan",
  "demi",
  "biar",
  "gara-gara",
  "oleh karena",
];

const ACTION_VERBS = new Set([
  "mengajak",
  "ajak",
  "mengundang",
  "membantu",
  "bantu",
  "menolong",
  "tolong",
  "memungut",
  "pungut",
  "mengambil",
  "ambil",
  "membuang",
  "buang",
  "merapikan",
  "rapikan",
  "menegur",
  "tegur",
  "mengingatkan",
  "ingatkan",
  "mendengarkan",
  "dengarkan",
  "meminta maaf",
  "minta maaf",
  "meminta izin",
  "minta izin",
  "meminta bantuan",
  "minta bantuan",
  "meminta",
  "minta",
  "mengganti",
  "ganti",
  "meminjamkan",
  "pinjamkan",
  "mencari",
  "cari",
  "menjelaskan",
  "jelaskan",
  "berdiskusi",
  "menyampaikan",
  "sampaikan",
  "mengungkapkan",
  "ungkapkan",
  "berbicara",
  "bicara",
  "berkata",
  "katakan",
  "mengatakan",
  "bilang",
  "memberi tahu",
  "memberitahu",
  "memilih",
  "pilih",
  "memutuskan",
  "putuskan",
  "menolak",
  "tolak",
  "menerima",
  "mengembalikan",
  "kembalikan",
  "melaporkan",
  "laporkan",
  "menemani",
  "temani",
  "menunggu",
  "tunggu",
  "berbagi",
  "menawarkan",
  "tawarkan",
  "menghubungi",
  "hubungi",
  "menyelesaikan",
  "selesaikan",
  "mengerjakan",
  "kerjakan",
  "menjaga",
  "jaga",
  "mengantre",
  "antre",
  "menyapa",
  "sapa",
  "berkenalan",
  "kenalan",
  "mengakui",
  "akui",
  "menghibur",
  "hibur",
  "menenangkan",
  "tenangkan",
  "menghargai",
  "hargai",
  "menghormati",
  "hormati",
  "bertanya",
  "tanya",
  "menjawab",
  "jawab",
  "bermain",
  "main",
  "membiarkan",
  "biarkan",
  "pergi",
  "mencoba",
]);

const SUBJECT_SKIP = new Set([
  "akan",
  "mau",
  "ingin",
  "hendak",
  "harus",
  "bisa",
  "dapat",
  "sedang",
  "lagi",
  "saja",
  "juga",
  "sudah",
  "telah",
  "tengah",
  "ikut",
  "coba",
  "tidak",
  "tak",
  "belum",
  "sangat",
  "sekali",
  "lebih",
  "boleh",
  "perlu",
  "dengan",
  "untuk",
  "ke",
  "di",
  "dari",
  "pada",
  "yang",
  "itu",
  "ini",
  "tersebut",
  "nya",
  "lah",
  "pun",
  "seorang",
  "para",
  "sang",
  "si",
]);

const COORDINATING = new Set(["dan", "serta", "atau"]);
const STUDENT_SUBJECTS = new Set(["saya", "aku", "kita", "kami"]);
const OTHER_SUBJECTS = new Set([
  "dia",
  "ia",
  "beliau",
  "mereka",
  "teman",
  "temannya",
  "siswa",
  "anak",
  "petugas",
  "anggota",
  "orang",
  "kakak",
  "adik",
  "ibu",
  "bapak",
  "guru",
  "lain",
  "lainnya",
  "semua",
]);

function termFound(text: string, term: string): boolean {
  const haystack = ` ${looseNormalize(text)} `;
  const needle = looseNormalize(term);
  if (!needle) return false;
  if (haystack.includes(` ${needle} `)) return true;

  const parts = needle.split(" ");
  const last = parts[parts.length - 1];
  const prefix = parts.slice(0, -1).join(" ");
  const withSuffix = prefix ? `${prefix} ${last}nya` : `${last}nya`;
  return haystack.includes(` ${withSuffix} `);
}

function hasAnyTerm(text: string, terms: string[]): boolean {
  return terms.some((term) => termFound(text, term));
}

// PERUBAHAN: mendeteksi klausa alasan yang terpisah setelah tanda baca.
function startsWithReasonTerm(text: string): boolean {
  const normalized = looseNormalize(text);
  return REASON_TERMS.some((term) => {
    const normalizedTerm = looseNormalize(term);
    return (
      normalized === normalizedTerm ||
      normalized.startsWith(`${normalizedTerm} `)
    );
  });
}

function tokenize(text: string): string[] {
  return looseNormalize(text).split(" ").filter(Boolean);
}

function matchActionVerb(
  token: string,
): { verb: string; implicitStudent: boolean } | null {
  if (ACTION_VERBS.has(token)) {
    return { verb: token, implicitStudent: false };
  }

  if (token.startsWith("ku") && token.length > 3) {
    const stem = token.slice(2);
    if (ACTION_VERBS.has(stem)) {
      return { verb: stem, implicitStudent: true };
    }
  }

  if (
    (token.endsWith("nya") || token.endsWith("lah")) &&
    token.length > 4 &&
    token !== "mainnya"
  ) {
    const stem = token.slice(0, -3);
    if (stem !== "main" && ACTION_VERBS.has(stem)) {
      return { verb: stem, implicitStudent: false };
    }
  }

  return null;
}

type ActionSubject = "student" | "other" | "none";

function resolveActionSubject(before: string[]): ActionSubject {
  let passedOther = false;

  for (let index = before.length - 1; index >= 0; index -= 1) {
    const token = before[index];
    if (SUBJECT_SKIP.has(token) || COORDINATING.has(token)) continue;
    if (STUDENT_SUBJECTS.has(token)) return "student";
    if (OTHER_SUBJECTS.has(token)) {
      passedOther = true;
      continue;
    }
    if (passedOther) return "other";
  }

  return passedOther ? "other" : "none";
}

function splitClauses(responseText: string): string[] {
  const clauses = responseText
    .split(
      /[.!?;,\n]+|\s+(?:tapi|tetapi|sedangkan|sementara|padahal|lalu|kemudian)\s+/i,
    ) // PERUBAHAN: koma juga memisahkan klausa agar alasan dapat dianalisis terpisah.
    .map((clause) => clause.trim())
    .filter(Boolean);

  return clauses.length > 0 ? clauses : [responseText];
}

function isEchoClause(clause: string, situation: string): boolean {
  const normalizedClause = looseNormalize(clause);
  const wordCount = normalizedClause.split(" ").filter(Boolean).length;
  if (wordCount < 4 || !situation) return false;
  return situation.includes(normalizedClause);
}

function matchActionAt(
  tokens: string[],
  index: number,
): { verb: string; implicitStudent: boolean; length: number } | null {
  for (const length of [3, 2]) {
    const phrase = tokens.slice(index, index + length).join(" ");
    if (tokens.length >= index + length && ACTION_VERBS.has(phrase)) {
      return { verb: phrase, implicitStudent: false, length };
    }
  }

  const single = matchActionVerb(tokens[index] ?? "");
  if (!single) return null;
  return { ...single, length: 1 };
}

function clauseHasStudentAction(clause: string, situation: string): boolean {
  const tokens = tokenize(clause);

  for (let index = 0; index < tokens.length; index += 1) {
    const matched = matchActionAt(tokens, index);
    if (!matched) continue;

    const subject = matched.implicitStudent
      ? "student"
      : resolveActionSubject(tokens.slice(0, index));
    const echoed = termFound(situation, matched.verb);

    if (subject === "student" || (subject === "none" && !echoed)) {
      return true;
    }
  }

  return false;
}

export function shouldShowSelfExpressionHelp(
  elapsedSeconds: number,
  responseText: string,
  scenario: SelfExpressionScenario,
): boolean {
  const rule = SELF_EXPRESSION_ADAPTIVE_RULES.find(
    (item) => item.id === "GUIDE_INCOMPLETE_RESPONSE",
  );
  const waitSeconds = rule?.condition.elapsedSecondsAtLeast ?? 90;
  const indicators = analyzeSelfExpressionResponse(responseText, scenario);

  return elapsedSeconds >= waitSeconds && indicators.isIncompleteResponse;
}

/**
 * Menganalisis keterkaitan skenario, pengungkapan perasaan/opini, pilihan tindakan,
 * alasan, dan kelengkapan respons tanpa memberikan label benar atau salah.
 */
export function analyzeSelfExpressionResponse(
  responseText: string,
  scenario: SelfExpressionScenario,
): SelfExpressionIndicators {
  const normalized = normalizeText(responseText);
  const words = normalized.split(/\s+/).filter(Boolean);
  const situation = looseNormalize(scenario.situation);
  const ownClauses = splitClauses(responseText).filter(
    (clause) => !isEchoClause(clause, situation),
  );
  const ownText = ownClauses.join(" ");

  const matchedScenarioTerms = Array.from(
    new Set(
      scenario.scenarioKeywords.filter((keyword) =>
        termFound(ownText, keyword),
      ),
    ),
  );

  // Perasaan mengenali keadaan emosional pada kalimat siswa. Kata "sendiri"
  // tidak dipakai karena bisa hanya menerangkan keadaan dalam skenario.
  const hasFeelingExpression = hasAnyTerm(ownText, FEELING_TERMS);

  // Pendapat dikenali dari sudut pandang siswa, bukan dari kata "akan" atau kata kerja.
  const hasOpinionExpression = hasAnyTerm(ownText, OPINION_TERMS);

  // PERUBAHAN: simpan hasil per klausa agar alasan dapat dihubungkan
  // dengan pilihan tindakan siswa, bukan dengan narasi perasaan tokoh lain.
  const actionByClause = ownClauses.map((clause) =>
    clauseHasStudentAction(clause, situation),
  );
  const hasActionChoice = actionByClause.some(Boolean);

  // PERUBAHAN: "sehingga" tidak dihitung karena menandai akibat, bukan alasan.
  // Alasan harus berada pada klausa tindakan yang sama atau menjadi klausa
  // alasan yang langsung berdekatan dengan klausa tindakan siswa.
  const hasReason = ownClauses.some((clause, index) => {
    if (!hasAnyTerm(clause, REASON_TERMS)) return false;

    if (actionByClause[index]) return true;

    if (!startsWithReasonTerm(clause)) return false;

    return Boolean(
      actionByClause[index - 1] || actionByClause[index + 1],
    );
  });

  // Ambang adaptasi tetap tiga kelompok seperti rancangan sebelumnya:
  // (perasaan atau pendapat), tindakan, dan alasan.
  const completedDimensionsCount = [
    hasFeelingExpression || hasOpinionExpression,
    hasActionChoice,
    hasReason,
  ].filter(Boolean).length;

  const minWordsRule =
    SELF_EXPRESSION_ADAPTIVE_RULES.find(
      (item) => item.id === "GUIDE_INCOMPLETE_RESPONSE",
    )?.condition.wordCountBelow ?? 8;

  const isIncompleteResponse =
    words.length < minWordsRule || completedDimensionsCount < 2;

  return {
    matchedScenarioTerms,
    scenarioRelevanceCount: matchedScenarioTerms.length,
    hasFeelingExpression,
    hasOpinionExpression,
    hasActionChoice,
    hasReason,
    completedDimensionsCount,
    wordCount: words.length,
    characterCount: responseText.trim().length,
    isIncompleteResponse,
  };
}

// PERUBAHAN: mencocokkan istilah evaluasi dengan kata atau frasa secara utuh.
function termSequenceMatchesAt(
  tokens: string[],
  target: string[],
  start: number,
): boolean {
  if (start + target.length > tokens.length) return false;

  return target.every((expected, offset) => {
    const actual = tokens[start + offset];

    return (
      actual === expected ||
      actual === `${expected}nya` ||
      actual === `${expected}lah`
    );
  });
}

// PERUBAHAN: menentukan posisi awal istilah dalam token respons.
function findTermTokenIndex(tokens: string[], term: string): number {
  const target = tokenize(term);

  if (target.length === 0) return -1;

  for (let index = 0; index <= tokens.length - target.length; index += 1) {
    if (termSequenceMatchesAt(tokens, target, index)) {
      return index;
    }
  }

  return -1;
}

// PERUBAHAN: memeriksa penyangkalan pada setiap kemunculan istilah.
// Istilah yang ditolak siswa tidak boleh dinilai sebagai pilihan berbahaya.
function isNegatedEvaluationTerm(clause: string, term: string): boolean {
  const tokens = tokenize(clause);
  const target = tokenize(term);

  if (target.length === 0) return false;

  let foundOccurrence = false;

  for (
    let index = 0;
    index <= tokens.length - target.length;
    index += 1
  ) {
    if (!termSequenceMatchesAt(tokens, target, index)) continue;

    foundOccurrence = true;

    const before = tokens
      .slice(Math.max(0, index - 5), index)
      .join(" ");

    const after = tokens
      .slice(index + target.length, index + target.length + 6)
      .join(" ");

    const negatedBefore =
      /\b(?:tidak|tak|bukan|jangan|hindari|menghindari|menolak|tanpa|belum|berhenti)\b(?:\s+\w+){0,3}\s*$/.test(
        before,
      );

    const rejectedAfter =
      /^(?:(?:itu|adalah|merupakan|termasuk)\s+)?(?:tidak baik|berbahaya|salah|tidak pantas|tidak seharusnya|tidak boleh|tidak benar|bisa menyakiti|dapat merugikan|perlu dihindari)\b/.test(
        after,
      );

    // Jika ditemukan satu kemunculan yang tidak disangkal,
    // istilah tersebut tetap perlu diperiksa sebagai tindakan yang dipilih.
    if (!negatedBefore && !rejectedAfter) {
      return false;
    }
  }

  return foundOccurrence;
}

// PERUBAHAN: memisahkan tindakan siswa dari tindakan orang lain.
function isStudentActionMention(
  clause: string,
  term: string,
): boolean {
  const tokens = tokenize(clause);
  const index = findTermTokenIndex(tokens, term);

  if (index < 0) return false;

  const beforeTokens = tokens.slice(0, index);
  const before = beforeTokens.join(" ");
  const subject = resolveActionSubject(beforeTokens);

  // Tindakan yang jelas dilakukan orang lain bukan pilihan siswa.
  if (subject === "other") return false;

  // Kalimat penjelas seperti "karena mengejek bisa menyakiti"
  // tidak otomatis dianggap sebagai tindakan yang dipilih siswa.
  const isExplanatoryClause =
    /^(?:karena|sebab|jika|bila|kalau|ketika|saat|misalnya|contohnya)\b/.test(
      looseNormalize(clause),
    );

  if (subject === "none" && isExplanatoryClause) {
    return false;
  }

  // Penyebutan tindakan sebagai objek, bukan pilihan tindakan.
  const isObjectDescription =
    /(?:ajakan|permintaan|perilaku|tindakan|perbuatan|larangan)$/.test(
      before,
    );

  if (isObjectDescription) return false;

  // Contoh: "teman meminta saya mengejek". Ini merupakan tekanan dari orang lain.
  const isRequestedBySomeoneElse =
    /\b(?:meminta|menyuruh|mengajak)\s+(?:aku|saya|kita|kami)\b/.test(
      before,
    );

  if (isRequestedBySomeoneElse) return false;

  return true;
}

// PERUBAHAN: hanya mengambil istilah yang benar-benar menjadi pilihan tindakan siswa.
function findEvaluationMatches(
  responseText: string,
  terms: string[],
  situation: string,
): string[] {
  const clauses = splitClauses(responseText).filter(
    (clause) => !isEchoClause(clause, looseNormalize(situation)),
  );

  return terms.filter((term) =>
    clauses.some((clause) => {
      if (!termFound(clause, term)) return false;

      if (isNegatedEvaluationTerm(clause, term)) {
        return false;
      }

      return isStudentActionMention(clause, term);
    }),
  );
}

// PERUBAHAN: evaluasi tidak mengharuskan satu jawaban baku.
// Pendapat personal tetap bebas, sedangkan tindakan, alasan, relevansi,
// serta indikasi keselamatan digunakan sebagai dasar umpan balik.
export function evaluateSelfExpressionResponse(
  responseText: string,
  scenario: SelfExpressionScenario,
  indicators: SelfExpressionIndicators,
): SelfExpressionEvaluationResult {
  const normalizedResponse = responseText.trim();

  if (!normalizedResponse) {
    return {
      status: "incomplete",
      message:
        "Jawabanmu belum diisi. Coba sampaikan pendapat atau pilihan tindakanmu terlebih dahulu.",
      matchedActionTerms: [],
    };
  }

  const guide = scenario.evaluationGuide;

  if (!guide) {
    return {
      status: "needs-guidance",
      message:
        "Terima kasih sudah menyampaikan pendapatmu. Coba jelaskan hubungan pilihan tindakanmu dengan situasi yang diberikan.",
      matchedActionTerms: [],
    };
  }

  // 1. Periksa tindakan yang berpotensi membahayakan terlebih dahulu.
  const unsafeMatches = findEvaluationMatches(
    normalizedResponse,
    guide.unsafeActionTerms,
    scenario.situation,
  );

  if (unsafeMatches.length > 0) {
    // PERUBAHAN: hindari pengulangan alternatif aman yang sudah ada di safetyFeedback.
    const safetyMessage = guide.safetyFeedback.includes(
      guide.safeAlternative,
    )
      ? guide.safetyFeedback
      : `${guide.safetyFeedback} ${guide.safeAlternative}`;

    return {
      status: "unsafe",
      message: safetyMessage,
      matchedActionTerms: unsafeMatches,
    };
  }

  // 2. Respons yang belum cukup lengkap memerlukan arahan tambahan.
  if (indicators.isIncompleteResponse) {
    return {
      status: "incomplete",
      message:
        "Terima kasih sudah mencoba menjawab. Coba tambahkan pendapat, pilihan tindakan, atau alasan agar jawabanmu lebih jelas.",
      matchedActionTerms: [],
    };
  }

  // 3. Istilah tindakan yang sesuai digunakan sebagai bukti pendukung,
  // bukan sebagai satu-satunya jawaban yang dianggap benar.
  const acceptableMatches = findEvaluationMatches(
    normalizedResponse,
    guide.acceptableActionTerms,
    scenario.situation,
  );

  // 4. Respons konstruktif harus relevan, memuat dimensi respons lengkap,
  // dan memiliki tindakan serta alasan yang teridentifikasi.
  // Pendapat siswa tidak dinilai benar atau salah.
  const isConstructive =
    indicators.scenarioRelevanceCount > 0 &&
    indicators.hasActionChoice &&
    indicators.hasReason &&
    indicators.completedDimensionsCount >= 3 &&
    !indicators.isIncompleteResponse;

  if (isConstructive) {
    return {
      status: "constructive",
      message: guide.constructiveFeedback,
      matchedActionTerms: acceptableMatches,
    };
  }

  return {
    status: "needs-guidance",
    message: guide.improvementFeedback,
    matchedActionTerms: acceptableMatches,
  };
}

// Profil adaptasi kini tunggal per akun, tidak dipisahkan berdasarkan kelas.
function getProfileStorageKey(userId?: string): string {
  return getUserScopedStorageKey(userId, CURRENT_PROFILE_KEY);
}

export function createDefaultSelfExpressionProfile(): SelfExpressionProfile {
  return {
    complexity: "simple",
    lowIndicatorStreak: 0,
    sessionsCompleted: 0,
    recentScenarioIds: [],
    updatedAt: new Date().toISOString(),
  };
}

export function loadSelfExpressionProfile(
  userId?: string,
): SelfExpressionProfile {
  const defaultProfile = createDefaultSelfExpressionProfile();
  if (typeof window === "undefined") return defaultProfile;

  try {
    const currentKey = getProfileStorageKey(userId);
    const currentRaw = window.localStorage.getItem(currentKey);
    if (currentRaw) {
      const parsed = JSON.parse(currentRaw) as Partial<SelfExpressionProfile> & { grade?: unknown; ageBand?: unknown };
      const parsedProfile = { ...parsed };
      delete parsedProfile.grade;
      delete parsedProfile.ageBand;
      const validComplexity = COMPLEXITY_ORDER.includes(parsedProfile.complexity as SelfExpressionComplexity);
      return {
        ...defaultProfile,
        ...parsedProfile,
        complexity: validComplexity ? (parsedProfile.complexity as SelfExpressionComplexity) : "simple",
        lowIndicatorStreak: typeof parsed.lowIndicatorStreak === "number" && Number.isFinite(parsed.lowIndicatorStreak) ? Math.max(0, parsed.lowIndicatorStreak) : 0,
        sessionsCompleted: typeof parsed.sessionsCompleted === "number" && Number.isFinite(parsed.sessionsCompleted) ? Math.max(0, parsed.sessionsCompleted) : 0,
        recentScenarioIds: Array.isArray(parsed.recentScenarioIds) ? parsed.recentScenarioIds.filter((value): value is string => typeof value === "string").slice(0, 3) : [],
      };
    }

    // Ambil progres lama terbaru dari profil yang dahulu dipisahkan berdasarkan kelas.
    const legacyProfiles: SelfExpressionProfile[] = [];
    const legacyProfileKeys = [
      `${PROFILE_STORAGE_PREFIX}umum`,
      ...([3, 4, 5, 6] as const).map((grade) => `${PROFILE_STORAGE_PREFIX}kelas-${grade}`),
    ];
    for (const legacyKeyName of legacyProfileKeys) {
      const legacyKey = getUserScopedStorageKey(userId, legacyKeyName);
      const raw = window.localStorage.getItem(legacyKey);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Partial<SelfExpressionProfile> & { grade?: unknown; ageBand?: unknown };
        const parsedProfile = { ...parsed };
        delete parsedProfile.grade;
        delete parsedProfile.ageBand;
        if (!COMPLEXITY_ORDER.includes(parsedProfile.complexity as SelfExpressionComplexity)) continue;
        legacyProfiles.push({
          ...defaultProfile,
          ...parsedProfile,
          complexity: parsedProfile.complexity as SelfExpressionComplexity,
          lowIndicatorStreak: typeof parsed.lowIndicatorStreak === "number" ? Math.max(0, parsed.lowIndicatorStreak) : 0,
          sessionsCompleted: typeof parsed.sessionsCompleted === "number" ? Math.max(0, parsed.sessionsCompleted) : 0,
          recentScenarioIds: Array.isArray(parsed.recentScenarioIds) ? parsed.recentScenarioIds.filter((value): value is string => typeof value === "string").slice(0, 3) : [],
        });
      } catch {
        // Abaikan profil lama yang tidak dapat dibaca.
      }
    }

    const migrated = legacyProfiles.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )[0] ?? defaultProfile;
    window.localStorage.setItem(currentKey, JSON.stringify(migrated));
    return migrated;
  } catch {
    return defaultProfile;
  }
}

export function saveSelfExpressionProfile(
  profile: SelfExpressionProfile,
  userId?: string,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(
      getProfileStorageKey(userId),
      JSON.stringify(profile),
    );
    return true;
  } catch {
    return false;
  }
}

export function saveSelfExpressionSession(
  session: SelfExpressionSessionRecord,
  userId?: string,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(getUserScopedStorageKey(userId, SESSION_STORAGE_KEY));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const previous = Array.isArray(parsed)
      ? (parsed as SelfExpressionSessionRecord[])
      : [];
    window.localStorage.setItem(
      getUserScopedStorageKey(userId, SESSION_STORAGE_KEY),
      JSON.stringify([...previous, session].slice(-MAX_STORED_SESSIONS)),
    );
    return true;
  } catch {
    return false;
  }
}

export function chooseSelfExpressionScenario(
  scenarios: SelfExpressionScenario[],
  profile: SelfExpressionProfile,
): SelfExpressionScenario | null {
  // Semua skenario dapat dipakai; metadata kelas pada JSON bukan filter siswa.
  const candidates = scenarios.filter(
    (item) => item.complexity === profile.complexity,
  );
  if (candidates.length === 0) return null;

  const notRecentlyUsed = candidates.filter(
    (item) => !profile.recentScenarioIds.includes(item.id),
  );
  const finalCandidates = notRecentlyUsed.length > 0 ? notRecentlyUsed : candidates;

  return finalCandidates[Math.floor(Math.random() * finalCandidates.length)] ?? null;
}

function changeComplexity(
  current: SelfExpressionComplexity,
  delta: -1 | 1,
): SelfExpressionComplexity {
  const currentIndex = COMPLEXITY_ORDER.indexOf(current);
  const nextIndex = Math.max(
    0,
    Math.min(COMPLEXITY_ORDER.length - 1, currentIndex + delta),
  );
  return COMPLEXITY_ORDER[nextIndex];
}

export function updateSelfExpressionProfile(
  profile: SelfExpressionProfile,
  indicators: SelfExpressionIndicators,
  scenarioId: string,
  evaluationStatus: SelfExpressionEvaluationStatus = "needs-guidance", // PERUBAHAN: adaptasi menggunakan hasil evaluasi.
): SelfExpressionProfile {
  const increaseRule = SELF_EXPRESSION_ADAPTIVE_RULES.find(
    (rule) => rule.id === "INCREASE_SCENARIO_COMPLEXITY",
  );

  const decreaseRule = SELF_EXPRESSION_ADAPTIVE_RULES.find(
    (rule) => rule.id === "SIMPLIFY_AFTER_REPEATED_INCOMPLETE",
  );

  const minRelevance = increaseRule?.condition.minScenarioRelevance ?? 1;
  const requiredDimensions = increaseRule?.condition.requiredDimensions ?? 3;
  const maxDimensionsLow = decreaseRule?.condition.maxDimensionsForLow ?? 1;
  const consecutiveSessions =
    decreaseRule?.condition.consecutiveSessions ?? 2;

  let nextComplexity = profile.complexity;
  let nextLowStreak = 0;

  const isConstructive =
    evaluationStatus === "constructive" &&
    indicators.scenarioRelevanceCount >= minRelevance &&
    indicators.completedDimensionsCount >= requiredDimensions &&
    !indicators.isIncompleteResponse;

  const isRepeatedlyIncomplete =
    evaluationStatus === "incomplete" &&
    indicators.completedDimensionsCount <= maxDimensionsLow &&
    indicators.isIncompleteResponse;

  if (isConstructive) {
    // Respons konstruktif menaikkan tingkat kesulitan satu tingkat.
    nextComplexity = changeComplexity(profile.complexity, 1);
    nextLowStreak = 0;
  } else if (isRepeatedlyIncomplete) {
    // Penurunan hanya dilakukan setelah dua sesi tidak lengkap berturut-turut.
    nextLowStreak = profile.lowIndicatorStreak + 1;

    if (nextLowStreak >= consecutiveSessions) {
      nextComplexity = changeComplexity(profile.complexity, -1);
      nextLowStreak = 0;
    }
  } else {
    // Respons tidak aman atau perlu panduan tidak menaikkan kompleksitas.
    // Sesi selain respons tidak lengkap memutus rangkaian indikator rendah.
    nextLowStreak = 0;
  }

  return {
    ...profile,
    complexity: nextComplexity,
    lowIndicatorStreak: nextLowStreak,
    sessionsCompleted: profile.sessionsCompleted + 1,
    recentScenarioIds: [scenarioId, ...profile.recentScenarioIds]
      .filter((value, index, array) => array.indexOf(value) === index)
      .slice(0, 3),
    updatedAt: new Date().toISOString(),
  };
}
