"use client";

import { useMemo, useState } from "react";
import {
  computeCreativityMetrics,
  computeKnowledgeMetrics,
  computeSelfExpressionMetrics,
  filterSessions,
} from "@/lib/admin/analytics";
import type { AdminDataset, GradeFilter, PeriodFilter } from "@/lib/admin/types";
import AdminFilterBar from "@/components/admin/AdminFilterBar";
import { AdminEmptyState, AdminErrorBanner } from "@/components/admin/AdminStateViews";

export default function AdminResultsClient({
  dataset,
  serverNowMs,
}: {
  dataset: AdminDataset;
  serverNowMs: number;
}) {
  const [period, setPeriod] = useState<PeriodFilter>("all");
  const [grade, setGrade] = useState<GradeFilter>("all");

  const filteredSessions = useMemo(
    () => filterSessions(dataset.sessions, period, grade, serverNowMs),
    [dataset.sessions, period, grade, serverNowMs],
  );

  const knowledge = useMemo(
    () => computeKnowledgeMetrics(filteredSessions),
    [filteredSessions],
  );
  const creativity = useMemo(
    () => computeCreativityMetrics(filteredSessions),
    [filteredSessions],
  );
  const selfExpression = useMemo(
    () => computeSelfExpressionMetrics(filteredSessions),
    [filteredSessions],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#2A7387] uppercase">
            Hasil Pembelajaran
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#0C3846] sm:text-3xl">
            Ringkasan Tiga Aktivitas
          </h1>
          <p className="mt-1 text-sm text-[#65828B]">
            Indikator agregat hasil belajar dari aktivitas Knowledge, Creativity,
            dan Self-Expression.
          </p>
        </div>

        <AdminFilterBar
          period={period}
          grade={grade}
          onPeriodChange={setPeriod}
          onGradeChange={setGrade}
        />
      </div>

      {dataset.sessionsError && (
        <AdminErrorBanner message={dataset.sessionsError} />
      )}

      {filteredSessions.length === 0 ? (
        <AdminEmptyState
          icon="bi-journal-check"
          title="Belum ada hasil pembelajaran"
          description="Belum ditemukan sesi selesai pada periode atau kelas yang dipilih."
        />
      ) : (
        <div className="space-y-6">
          {/* 1. KNOWLEDGE */}
          <section className="rounded-3xl border border-[#DCEBF0] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F4F8]">
                  <i className="bi bi-lightbulb text-xl text-[#2A7387]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0C3846]">Knowledge</h2>
                  <p className="text-xs text-[#65828B]">
                    {knowledge.sessionCount} sesi selesai
                  </p>
                </div>
              </div>
            </div>

            {knowledge.sessionCount === 0 ? (
              <p className="mt-4 text-sm text-[#65828B]">
                Belum ada sesi Knowledge pada filter ini.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Jumlah soal dikerjakan
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                      {knowledge.totalQuestions}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      {knowledge.totalCorrect} jawaban benar
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Akurasi jawaban
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                      {knowledge.averageAccuracy !== null
                        ? `${knowledge.averageAccuracy}%`
                        : "Belum ada data"}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      Agregat seluruh soal Knowledge
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Perubahan tingkat kesulitan
                    </p>
                    <p className="mt-2 text-sm font-bold text-[#0C3846]">
                      Naik: {knowledge.difficultyChanges.increased} · Tetap:{" "}
                      {knowledge.difficultyChanges.maintained} · Turun:{" "}
                      {knowledge.difficultyChanges.decreased}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      Asesmen awal: {knowledge.difficultyChanges.initial} ·
                      Mudah {knowledge.difficultyDistribution.Mudah} / Sedang{" "}
                      {knowledge.difficultyDistribution.Sedang} / Menantang{" "}
                      {knowledge.difficultyDistribution.Menantang}
                    </p>
                  </div>
                </div>

                {knowledge.categoryStats.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-[#0C3846]">
                      Kategori materi yang dikerjakan
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {knowledge.categoryStats.map((item) => (
                        <div
                          key={item.category}
                          className="rounded-2xl border border-[#DCEBF0] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#0C3846]">
                              {item.category}
                            </span>
                            <span className="text-sm font-extrabold text-[#2A7387]">
                              {item.accuracy}%
                            </span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEF5F7]">
                            <div
                              className="h-full rounded-full bg-[#2A7387]"
                              style={{ width: `${item.accuracy}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs text-[#65828B]">
                            {item.correct} dari {item.total} soal benar
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. CREATIVITY */}
          <section className="rounded-3xl border border-[#DCEBF0] bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3D9]">
                <i className="bi bi-palette text-xl text-[#94651B]" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0C3846]">Creativity</h2>
                <p className="text-xs text-[#65828B]">
                  {creativity.sessionCount} sesi selesai
                </p>
              </div>
            </div>

            {creativity.sessionCount === 0 ? (
              <p className="mt-4 text-sm text-[#65828B]">
                Belum ada sesi Creativity pada filter ini.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#F7FBFC] p-4">
                  <p className="text-xs font-semibold text-[#65828B]">
                    Objek berhasil diidentifikasi
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                    {creativity.averageObjectsIdentified ?? 0}{" "}
                    <span className="text-sm font-medium text-[#65828B]">
                      rata-rata / sesi
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#65828B]">
                    Total {creativity.totalObjectsIdentified} objek disebut (dari{" "}
                    {creativity.totalReferenceObjects} objek referensi)
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F7FBFC] p-4">
                  <p className="text-xs font-semibold text-[#65828B]">
                    Kelengkapan alasan
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                    {creativity.reasonRate !== null
                      ? `${creativity.reasonRate}%`
                      : "Belum ada data"}
                  </p>
                  <p className="mt-1 text-xs text-[#65828B]">
                    {creativity.reasonCompletedCount} dari{" "}
                    {creativity.sessionCount} sesi memuat alasan · Rata-rata{" "}
                    {creativity.averageIdeaVariety ?? 0} ragam ide
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F7FBFC] p-4">
                  <p className="text-xs font-semibold text-[#65828B]">
                    Perkembangan kompleksitas
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#0C3846]">
                    Naik: {creativity.complexityChanges.increased} · Tetap:{" "}
                    {creativity.complexityChanges.maintained} · Turun:{" "}
                    {creativity.complexityChanges.decreased}
                  </p>
                  <p className="mt-1 text-xs text-[#65828B]">
                    Sederhana {creativity.complexityDistribution.simple} ·
                    Menengah {creativity.complexityDistribution.medium} ·
                    Kompleks {creativity.complexityDistribution.complex}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* 3. SELF-EXPRESSION */}
          <section className="rounded-3xl border border-[#DCEBF0] bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F4F8]">
                <i
                  className="bi bi-chat-square-text text-xl text-[#2A7387]"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0C3846]">
                  Self-Expression
                </h2>
                <p className="text-xs text-[#65828B]">
                  {selfExpression.sessionCount} sesi selesai
                </p>
              </div>
            </div>

            {selfExpression.sessionCount === 0 ? (
              <p className="mt-4 text-sm text-[#65828B]">
                Belum ada sesi Self-Expression pada filter ini.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Kelengkapan pendapat
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                      {selfExpression.opinionOrFeelingRate !== null
                        ? `${selfExpression.opinionOrFeelingRate}%`
                        : "Belum ada data"}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      Pendapat: {selfExpression.opinionCompletedCount} ·
                      Perasaan: {selfExpression.feelingCompletedCount}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Pilihan tindakan
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                      {selfExpression.actionRate !== null
                        ? `${selfExpression.actionRate}%`
                        : "Belum ada data"}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      {selfExpression.actionCompletedCount} dari{" "}
                      {selfExpression.sessionCount} sesi memuat tindakan
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Kelengkapan alasan
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                      {selfExpression.reasonRate !== null
                        ? `${selfExpression.reasonRate}%`
                        : "Belum ada data"}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      Rata-rata {selfExpression.averageDimensions ?? 0} dari 3
                      dimensi
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F7FBFC] p-4">
                    <p className="text-xs font-semibold text-[#65828B]">
                      Perkembangan kompleksitas
                    </p>
                    <p className="mt-2 text-sm font-bold text-[#0C3846]">
                      Naik: {selfExpression.complexityChanges.increased} ·
                      Tetap: {selfExpression.complexityChanges.maintained} ·
                      Turun: {selfExpression.complexityChanges.decreased}
                    </p>
                    <p className="mt-1 text-xs text-[#65828B]">
                      Sederhana {selfExpression.complexityDistribution.simple} ·
                      Menengah {selfExpression.complexityDistribution.medium} ·
                      Kompleks {selfExpression.complexityDistribution.complex}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#DCEBF0] p-4">
                  <p className="text-xs font-bold text-[#0C3846]">
                    Ringkasan Status Evaluasi Tindakan
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    <span className="rounded-full bg-[#F0FAF5] px-3 py-1.5 font-semibold text-[#27634B]">
                      Konstruktif:{" "}
                      {selfExpression.evaluationBreakdown.constructive}
                    </span>
                    <span className="rounded-full bg-[#E4F4F8] px-3 py-1.5 font-semibold text-[#2A7387]">
                      Memerlukan panduan:{" "}
                      {selfExpression.evaluationBreakdown["needs-guidance"]}
                    </span>
                    <span className="rounded-full bg-[#FFF8E8] px-3 py-1.5 font-semibold text-[#76551B]">
                      Belum lengkap:{" "}
                      {selfExpression.evaluationBreakdown.incomplete}
                    </span>
                    <span className="rounded-full bg-red-50 px-3 py-1.5 font-semibold text-red-700">
                      Perlu alternatif aman:{" "}
                      {selfExpression.evaluationBreakdown.unsafe}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
