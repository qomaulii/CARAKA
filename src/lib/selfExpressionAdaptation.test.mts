import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SELF_EXPRESSION_SCENARIOS } from "../data/selfExpressionScenariosLegacy";
import {
  SELF_EXPRESSION_ADAPTIVE_RULES,
  analyzeSelfExpressionResponse,
  chooseSelfExpressionScenario,
  createDefaultSelfExpressionProfile,
  shouldShowSelfExpressionHelp,
  updateSelfExpressionProfile,
} from "./selfExpressionAdaptation";
import type { SelfExpressionScenario } from "./selfExpressionTypes.ts";

function scenario(id: string): SelfExpressionScenario {
  const found = SELF_EXPRESSION_SCENARIOS.find((item) => item.id === id);
  if (!found) throw new Error(`Skenario tidak ditemukan: ${id}`);
  return found;
}

const lonelyFriend = scenario("se-teman-sendirian-34");
const newStudent = scenario("se-teman-baru-56");
const trash = scenario("se-sampah-halaman-34");
const queue = scenario("se-antre-kantin-34");
const homework = scenario("se-tugas-vs-main-56");
const litterHabit = scenario("se-sampah-halaman-56");

describe("analisis empat indikator Self-Expression", () => {
  it("mengenali perasaan, pendapat, tindakan siswa, dan alasan", () => {
    const result = analyzeSelfExpressionResponse(
      "Menurutku dia merasa sedih. Aku akan mengajaknya bermain karena dia kesepian.",
      lonelyFriend,
    );

    assert.equal(result.hasFeelingExpression, true);
    assert.equal(result.hasOpinionExpression, true);
    assert.equal(result.hasActionChoice, true);
    assert.equal(result.hasReason, true);
    assert.equal(result.completedDimensionsCount, 3);
    assert.equal(result.isIncompleteResponse, false);
    assert.ok(result.scenarioRelevanceCount >= 1);
  });

  it("tidak menghitung tindakan yang hanya diceritakan dalam skenario", () => {
    const result = analyzeSelfExpressionResponse(
      "Menurutku teman itu sedih karena sendirian sementara yang lain bermain.",
      lonelyFriend,
    );

    assert.equal(result.hasFeelingExpression, true);
    assert.equal(result.hasOpinionExpression, true);
    assert.equal(result.hasReason, true);
    assert.equal(result.hasActionChoice, false);
    assert.equal(result.completedDimensionsCount, 2);
  });

  it("menghitung jawaban tindakan bentuk dasar milik siswa", () => {
    const result = analyzeSelfExpressionResponse(
      "Mengajaknya bermain biar dia tidak sedih.",
      lonelyFriend,
    );

    assert.equal(result.hasActionChoice, true);
    assert.equal(result.hasFeelingExpression, true);
    assert.equal(result.hasReason, true);
    assert.equal(result.hasOpinionExpression, false);
  });

  it("mengenali sufiks -nya, subjek ku-, dan sinonim siswa sekolah dasar", () => {
    const result = analyzeSelfExpressionResponse(
      "Sebaiknya kubantu temannya mengambil sampah supaya halaman tidak kotor. Aku gembira kalau sekolah bersih.",
      trash,
    );

    assert.equal(result.hasOpinionExpression, true);
    assert.equal(result.hasActionChoice, true);
    assert.equal(result.hasReason, true);
    assert.equal(result.hasFeelingExpression, true);
    assert.ok(result.matchedScenarioTerms.includes("teman"));
    assert.ok(result.matchedScenarioTerms.includes("sampah"));
  });

  it("tidak menganggap terima kasih, ikut sedih, atau kata akan sebagai tindakan", () => {
    const thanks = analyzeSelfExpressionResponse(
      "Terima kasih, aku senang karena kamu baik.",
      lonelyFriend,
    );
    const alsoSad = analyzeSelfExpressionResponse(
      "Aku ikut sedih karena kasihan.",
      lonelyFriend,
    );
    const intentionOnly = analyzeSelfExpressionResponse(
      "Aku akan merasa sedih karena teman itu sendirian.",
      lonelyFriend,
    );

    assert.equal(thanks.hasActionChoice, false);
    assert.equal(alsoSad.hasActionChoice, false);
    assert.equal(alsoSad.hasFeelingExpression, true);
    assert.equal(intentionOnly.hasActionChoice, false);
    assert.equal(intentionOnly.hasFeelingExpression, true);
  });

  it("membedakan tindakan orang lain dari tindakan siswa", () => {
    const otherPerson = analyzeSelfExpressionResponse(
      "Dia akan menolong temannya karena kasihan.",
      lonelyFriend,
    );
    const student = analyzeSelfExpressionResponse(
      "Aku akan menolong dan menemaninya karena kasihan.",
      lonelyFriend,
    );

    assert.equal(otherPerson.hasActionChoice, false);
    assert.equal(student.hasActionChoice, true);
  });

  it("mengabaikan salinan situasi saat menilai indikator dan relevansi", () => {
    const copied = analyzeSelfExpressionResponse(
      lonelyFriend.situation,
      lonelyFriend,
    );
    const copiedReason = analyzeSelfExpressionResponse(
      "Beberapa teman menganggap hal itu biasa saja karena ada petugas kebersihan.",
      litterHabit,
    );

    assert.equal(copied.hasActionChoice, false);
    assert.equal(copied.hasFeelingExpression, false);
    assert.equal(copied.hasReason, false);
    assert.equal(copied.scenarioRelevanceCount, 0);
    assert.equal(copiedReason.hasReason, false);
  });

  it("tidak memakai kata baru atau depan sebagai relevansi yang terlalu longgar", () => {
    const justAboutTo = analyzeSelfExpressionResponse(
      "Aku baru merasa gembira karena hari ini menyenangkan.",
      newStudent,
    );
    const frontOfHouse = analyzeSelfExpressionResponse(
      "Aku berdiri di depan rumah karena cuaca panas.",
      queue,
    );
    const onTopic = analyzeSelfExpressionResponse(
      "Anak baru itu bingung. Aku akan mengajaknya berkenalan karena dia butuh teman.",
      newStudent,
    );

    assert.equal(justAboutTo.scenarioRelevanceCount, 0);
    assert.equal(frontOfHouse.matchedScenarioTerms.includes("depan"), false);
    assert.equal(frontOfHouse.scenarioRelevanceCount, 0);
    assert.ok(onTopic.scenarioRelevanceCount >= 1);
    assert.equal(onTopic.hasActionChoice, true);
  });

  it("tidak menaikkan relevansi hanya karena kata selesai pada jawaban lain", () => {
    const unrelated = analyzeSelfExpressionResponse(
      "Aku sudah selesai makan karena lapar.",
      homework,
    );

    assert.equal(unrelated.scenarioRelevanceCount, 0);
    assert.equal(unrelated.hasReason, true);
  });
});

describe("aturan adaptasi Self-Expression", () => {
  it("mempertahankan ambang naik, turun, dan bantuan", () => {
    const increase = SELF_EXPRESSION_ADAPTIVE_RULES.find(
      (rule) => rule.id === "INCREASE_SCENARIO_COMPLEXITY",
    );
    const decrease = SELF_EXPRESSION_ADAPTIVE_RULES.find(
      (rule) => rule.id === "SIMPLIFY_AFTER_REPEATED_INCOMPLETE",
    );
    const guide = SELF_EXPRESSION_ADAPTIVE_RULES.find(
      (rule) => rule.id === "GUIDE_INCOMPLETE_RESPONSE",
    );

    assert.equal(increase?.condition.minScenarioRelevance, 1);
    assert.equal(increase?.condition.requiredDimensions, 3);
    assert.equal(decrease?.condition.maxDimensionsForLow, 1);
    assert.equal(decrease?.condition.consecutiveSessions, 2);
    assert.equal(guide?.condition.elapsedSecondsAtLeast, 90);
    assert.equal(guide?.condition.wordCountBelow, 8);
  });

  it("menaikkan kompleksitas hanya jika relevan dan tiga kelompok lengkap", () => {
    const complete = analyzeSelfExpressionResponse(
      "Menurutku dia sedih. Aku akan mengajak teman itu bermain karena dia kesepian.",
      lonelyFriend,
    );
    const offTopic = analyzeSelfExpressionResponse(
      "Menurutku aku takut. Aku akan melaporkan kejadian itu karena aku cemas.",
      lonelyFriend,
    );

    const increased = updateSelfExpressionProfile(
      createDefaultSelfExpressionProfile("kelas-3-4"),
      complete,
      lonelyFriend.id,
    );
    const maintained = updateSelfExpressionProfile(
      createDefaultSelfExpressionProfile("kelas-3-4"),
      offTopic,
      lonelyFriend.id,
    );

    assert.equal(complete.completedDimensionsCount, 3);
    assert.equal(increased.complexity, "complex");
    assert.equal(offTopic.scenarioRelevanceCount, 0);
    assert.equal(maintained.complexity, "medium");
  });

  it("menurunkan kompleksitas setelah dua sesi rendah berturut-turut", () => {
    const low = analyzeSelfExpressionResponse("hmm", lonelyFriend);
    let profile = createDefaultSelfExpressionProfile("kelas-3-4");

    profile = updateSelfExpressionProfile(profile, low, lonelyFriend.id);
    assert.equal(profile.complexity, "medium");
    assert.equal(profile.lowIndicatorStreak, 1);

    profile = updateSelfExpressionProfile(profile, low, lonelyFriend.id);
    assert.equal(profile.complexity, "simple");
    assert.equal(profile.lowIndicatorStreak, 0);
    assert.equal(profile.sessionsCompleted, 2);
  });

  it("memutus rentetan sesi rendah bila respons berikutnya tidak rendah", () => {
    const low = analyzeSelfExpressionResponse("hmm", lonelyFriend);
    const partial = analyzeSelfExpressionResponse(
      "Menurutku teman itu sedih karena sendirian sementara yang lain bermain.",
      lonelyFriend,
    );
    let profile = createDefaultSelfExpressionProfile("kelas-3-4");

    profile = updateSelfExpressionProfile(profile, low, lonelyFriend.id);
    profile = updateSelfExpressionProfile(profile, partial, lonelyFriend.id);

    assert.equal(partial.completedDimensionsCount, 2);
    assert.equal(profile.lowIndicatorStreak, 0);
    assert.equal(profile.complexity, "medium");
  });

  it("tetap di batas simple atau complex saat adaptasi melewati ujung skala", () => {
    const low = analyzeSelfExpressionResponse("hmm", lonelyFriend);
    const complete = analyzeSelfExpressionResponse(
      "Menurutku dia sedih. Aku akan mengajak teman itu bermain karena dia kesepian.",
      lonelyFriend,
    );

    let simple = createDefaultSelfExpressionProfile("kelas-3-4");
    simple = { ...simple, complexity: "simple" };
    simple = updateSelfExpressionProfile(simple, low, lonelyFriend.id);
    simple = updateSelfExpressionProfile(simple, low, lonelyFriend.id);
    assert.equal(simple.complexity, "simple");

    let complex = createDefaultSelfExpressionProfile("kelas-3-4");
    complex = { ...complex, complexity: "complex" };
    complex = updateSelfExpressionProfile(complex, complete, lonelyFriend.id);
    assert.equal(complex.complexity, "complex");
  });

  it("menampilkan bantuan setelah 90 detik hanya jika respons belum lengkap", () => {
    const shortAnswer = "aku sedih";
    const complete =
      "Menurutku dia sedih. Aku akan mengajak teman itu bermain karena dia kesepian.";

    assert.equal(
      shouldShowSelfExpressionHelp(89, shortAnswer, lonelyFriend),
      false,
    );
    assert.equal(
      shouldShowSelfExpressionHelp(90, shortAnswer, lonelyFriend),
      true,
    );
    assert.equal(
      shouldShowSelfExpressionHelp(90, complete, lonelyFriend),
      false,
    );
  });

  it("memilih skenario sesuai kelompok usia dan kompleksitas profil", () => {
    const profile = createDefaultSelfExpressionProfile("kelas-5-6");
    const selected = chooseSelfExpressionScenario(
      SELF_EXPRESSION_SCENARIOS,
      profile,
    );

    assert.ok(selected);
    assert.equal(selected?.ageBand, "kelas-5-6");
    assert.equal(selected?.complexity, "medium");
    assert.equal(
      chooseSelfExpressionScenario([], profile),
      null,
    );
  });
});
