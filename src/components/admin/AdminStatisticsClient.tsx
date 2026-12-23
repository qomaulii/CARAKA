"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  computeActivityCounts,
  computeAdaptationSummary,
  computeDailyActivitySeries,
  filterSessions,
  formatActivityLabel,
  formatDifficultyChangeLabel,
  formatDifficultyLabel,
} from "@/lib/admin/analytics";
import type { AdminDataset, PeriodFilter } from "@/lib/admin/types";
import {
  AdminActivityBarChart,
  AdminDailyTrendChart,
} from "@/components/admin/AdminActivityChart";
import AdminFilterBar from "@/components/admin/AdminFilterBar";
import { AdminEmptyState, AdminErrorBanner } from "@/components/admin/AdminStateViews";

const RULE_LABELS: Record<string, string> = {
  EVALUATE_NEXT_LEARNING_LEVEL: "Knowledge: Evaluasi tingkat kesulitan antar-sesi",
  INCREASE_IMAGE_COMPLEXITY: "Creativity: Naikkan kompleksitas gambar",
  SIMPLIFY_AFTER_REPEATED_DIFFICULTY:
    "Creativity: Sederhanakan kompleksitas setelah 2 sesi indikator rendah",
  MAINTAIN_CURRENT_COMPLEXITY: "Creativity: Pertahankan kompleksitas saat ini",
  INCREASE_SCENARIO_COMPLEXITY: "Self-Expression: Naikkan kompleksitas skenario",
  SIMPLIFY_AFTER_REPEATED_INCOMPLETE:
    "Self-Expression: Sederhanakan kompleksitas setelah 2 sesi belum lengkap",
  MAINTAIN_SCENARIO_COMPLEXITY:
    "Self-Expression: Pertahankan kompleksitas skenario",
};

export default function AdminStatisticsClient({
  dataset,
  serverNowMs,
}: {
  dataset: AdminDataset;
  serverNowMs: number;
}) {
  const [period, setPeriod] = useState<PeriodFilter>("30d");

  const filteredSessions = useMemo(
    () => filterSessions(dataset.sessions, period, serverNowMs),
    [dataset.sessions, period, serverNowMs],
  );

  const activityCounts = useMemo(
    () => computeActivityCounts(filteredSessions),
    [filteredSessions],
  );

  const adaptationSummary = useMemo(
    () => computeAdaptationSummary(filteredSessions),
    [filteredSessions],
  );

  const dailySeries = useMemo(
    () => computeDailyActivitySeries(filteredSessions, 14, serverNowMs),
    [filteredSessions, serverNowMs],
  );

  const studentNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const student of dataset.students) {
      map.set(student.id, student.full_name);
    }
    return map;
  }, [dataset.students]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#2A7387] uppercase">
            Statistik &amp; Adaptasi
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#0C3846] sm:text-3xl">
            Statistik Aktivitas &amp; Sistem Adaptif
          </h1>
          <p className="mt-1 text-sm text-[#65828B]">
            Analisis tren sesi, perubahan tingkat kesulitan, dan rekomendasi
            pembelajaran dari sistem adaptif CARAKA.
          </p>
        </div>

        <AdminFilterBar period={period} onPeriodChange={setPeriod} />
      </div>

      {dataset.sessionsError && (
        <AdminErrorBanner message={dataset.sessionsError} />
      )}

      {/* Catatan Etika & Batasan FER */}
      <aside className="rounded-2xl border border-[#DCEBF0] bg-[#E4F4F8] p-4 text-xs leading-6 text-[#0C3846]">
        <p className="font-bold">
          Kebijakan Perlindungan Data Anak &amp; Batasan FER
        </p>
        <p className="mt-1 text-[#496C77]">
          Facial Expression Recognition (FER) merupakan fitur pendukung
          eksperimental di perangkat siswa dan <strong>tidak pernah</strong>{" "}
          digunakan untuk menentukan nilai siswa, kemampuan siswa, peringkat,
          maupun keputusan adaptasi. Rekomendasi adaptif pada halaman ini
          dihasilkan murni dari indikator pengerjaan soal, identifikasi objek,
          dan kelengkapan struktur respons.
        </p>
      </aside>

      {filteredSessions.length === 0 ? (
        <AdminEmptyState
          icon="bi-bar-chart-line"
          title="Belum ada data statistik"
          description="Belum ada sesi pembelajaran yang cocok dengan filter periode saat ini."
        />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Tren 14 hari */}
            <section className="rounded-xl border border-[#D5E4E9] bg-white p-6">
              <h2 className="text-lg font-bold text-[#0C3846]">
                Tren Sesi 14 Hari Terakhir
              </h2>
              <p className="mt-1 text-xs text-[#65828B]">
                Jumlah sesi selesai per hari menurut jenis aktivitas
              </p>
              <div className="mt-4">
                <AdminDailyTrendChart series={dailySeries} />
              </div>
            </section>

            {/* Perbandingan Aktivitas */}
            <section className="rounded-xl border border-[#D5E4E9] bg-white p-6">
              <h2 className="text-lg font-bold text-[#0C3846]">
                Perbandingan Aktivitas
              </h2>
              <p className="mt-1 text-xs text-[#65828B]">
                Total {activityCounts.total} sesi sesuai filter aktif
              </p>
              <div className="mt-6">
                <AdminActivityBarChart
                  items={[
                    {
                      label: "Knowledge",
                      count: activityCounts.knowledge,
                      colorClass: "bg-[#0C3846]",
                      accentBgClass: "bg-[#E4F4F8]",
                      icon: "bi-lightbulb",
                    },
                    {
                      label: "Creativity",
                      count: activityCounts.creativity,
                      colorClass: "bg-[#D49A3B]",
                      accentBgClass: "bg-[#FFF3D9]",
                      icon: "bi-palette",
                    },
                    {
                      label: "Self-Expression",
                      count: activityCounts.selfExpression,
                      colorClass: "bg-[#2A7387]",
                      accentBgClass: "bg-[#E4F4F8]",
                      icon: "bi-chat-square-text",
                    },
                  ]}
                />
              </div>
            </section>
          </div>

          {/* E. Statistik Adaptasi */}
          <section className="rounded-xl border border-[#D5E4E9] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0C3846]">
              Statistik Adaptasi &amp; Rekomendasi Pembelajaran
            </h2>
            <p className="mt-1 text-xs text-[#65828B]">
              Ringkasan transisi tingkat kesulitan dan aturan adaptif yang
              dijalankan sistem.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-[#F0FAF5] p-4">
                <p className="text-xs font-semibold text-[#27634B]">
                  Tingkat Naik
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                  {adaptationSummary.overallChanges.increased}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7FBFC] p-4">
                <p className="text-xs font-semibold text-[#2A7387]">
                  Tingkat Tetap
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                  {adaptationSummary.overallChanges.maintained}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF8E8] p-4">
                <p className="text-xs font-semibold text-[#76551B]">
                  Tingkat Turun
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                  {adaptationSummary.overallChanges.decreased}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7FBFC] p-4">
                <p className="text-xs font-semibold text-[#65828B]">
                  Asesmen Awal Knowledge
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
                  {adaptationSummary.overallChanges.initial}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-bold text-[#0C3846]">
                  Aturan Adaptif yang Terpicu
                </h3>
                {adaptationSummary.ruleBreakdown.length === 0 ? (
                  <p className="mt-2 text-xs text-[#65828B]">
                    Belum ada catatan aturan adaptif.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {adaptationSummary.ruleBreakdown.map((item) => (
                      <li
                        key={item.ruleId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] px-4 py-2.5 text-xs"
                      >
                        <span className="font-medium text-[#0C3846]">
                          {RULE_LABELS[item.ruleId] ?? item.ruleId}
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-bold text-[#2A7387] ring-1 ring-[#DCEBF0]">
                          {item.count}x
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0C3846]">
                  Kategori Knowledge yang Perlu Penguatan
                </h3>
                {adaptationSummary.knowledgeReinforcementCategories.length ===
                0 ? (
                  <p className="mt-2 text-xs text-[#65828B]">
                    Belum ada rekomendasi penguatan kategori pada filter ini.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {adaptationSummary.knowledgeReinforcementCategories.map(
                      (item) => (
                        <li
                          key={item.category}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] px-4 py-2.5 text-xs"
                        >
                          <span className="font-semibold text-[#0C3846]">
                            {item.category}
                          </span>
                          <span className="rounded-full bg-[#FFF3D9] px-2.5 py-0.5 font-bold text-[#94651B]">
                            {item.count} rekomendasi
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </div>

            {adaptationSummary.recentRecommendations.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-[#0C3846]">
                  Rekomendasi Pembelajaran Terbaru
                </h3>
                <div className="mt-3 space-y-2.5">
                  {adaptationSummary.recentRecommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/siswa/${rec.userId}`}
                            className="font-bold text-[#0C3846] hover:text-[#2A7387] hover:underline"
                          >
                            {studentNameMap.get(rec.userId) ?? "Siswa"}
                          </Link>
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#2A7387] ring-1 ring-[#DCEBF0]">
                            {formatActivityLabel(rec.activityType)}
                          </span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[#496C77] ring-1 ring-[#DCEBF0]">
                            {formatDifficultyLabel(rec.difficultyBefore)} →{" "}
                            {formatDifficultyLabel(rec.difficultyAfter)} (
                            {formatDifficultyChangeLabel(rec.difficultyChange)})
                          </span>
                        </div>
                        <span className="text-[#65828B]">
                          {new Date(rec.completedAt).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                      <p className="mt-2 leading-5 text-[#496C77]">
                        {rec.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
