"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  computeActivityCounts,
  computeAdaptationSummary,
  computeUserSummary,
  filterSessions,
  formatActivityLabel,
  formatDifficultyChangeLabel,
  formatDifficultyLabel,
} from "@/lib/admin/analytics";
import type { AdminDataset, PeriodFilter } from "@/lib/admin/types";
import { AdminActivityBarChart } from "@/components/admin/AdminActivityChart";
import AdminFilterBar from "@/components/admin/AdminFilterBar";
import { AdminEmptyState, AdminErrorBanner } from "@/components/admin/AdminStateViews";

export default function AdminOverviewClient({
  dataset,
  serverNowMs,
}: {
  dataset: AdminDataset;
  serverNowMs: number;
}) {
  const [period, setPeriod] = useState<PeriodFilter>("all");

  const userSummary = useMemo(
    () => computeUserSummary(dataset.students, dataset.sessions, serverNowMs),
    [dataset.students, dataset.sessions, serverNowMs],
  );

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
            Dashboard Admin CARAKA
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#0C3846] sm:text-3xl">
            Ringkasan Pembelajaran
          </h1>
          <p className="mt-1 text-sm text-[#65828B]">
            Pantau keaktifan siswa dan perkembangan sesi pembelajaran adaptif.
          </p>
        </div>

        <AdminFilterBar period={period} onPeriodChange={setPeriod} />
      </div>

      {dataset.studentsError && (
        <AdminErrorBanner message={dataset.studentsError} />
      )}
      {dataset.sessionsError && (
        <AdminErrorBanner message={dataset.sessionsError} />
      )}

      {/* A. Ringkasan pengguna */}
      <section aria-label="Ringkasan pengguna" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D5E4E9] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#65828B]">
              Total siswa terdaftar
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E4F4F8]">
              <i className="bi bi-people text-lg text-[#2A7387]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0C3846]">
            {userSummary.totalStudents}
          </p>
          <p className="mt-1 text-xs text-[#65828B]">
            Akun siswa terverifikasi profil
          </p>
        </div>

        <div className="rounded-xl border border-[#D5E4E9] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#65828B]">
              Pengguna aktif (30 hari)
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF5E7]">
              <i className="bi bi-person-check text-lg text-[#27634B]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0C3846]">
            {userSummary.activeUsers30d}
          </p>
          <p className="mt-1 text-xs text-[#65828B]">
            Minimal 1 sesi dalam 30 hari terakhir
          </p>
        </div>

        <div className="rounded-xl border border-[#D5E4E9] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#65828B]">
              Total sesi pembelajaran
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF3D9]">
              <i className="bi bi-journal-check text-lg text-[#94651B]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0C3846]">
            {userSummary.totalSessions}
          </p>
          <p className="mt-1 text-xs text-[#65828B]">
            Sesuai filter: {filteredSessions.length} sesi
          </p>
        </div>

        <div className="rounded-xl border border-[#D5E4E9] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#65828B]">
              Kenaikan tingkat adaptif
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E4F4F8]">
              <i className="bi bi-graph-up-arrow text-lg text-[#2A7387]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#0C3846]">
            {adaptationSummary.overallChanges.increased}
          </p>
          <p className="mt-1 text-xs text-[#65828B]">
            Tetap: {adaptationSummary.overallChanges.maintained} · Turun:{" "}
            {adaptationSummary.overallChanges.decreased}
          </p>
        </div>
      </section>

      <div className="grid gap-6">
        {/* B. Statistik aktivitas */}
        <section className="rounded-xl border border-[#D5E4E9] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0C3846]">
                Statistik Aktivitas
              </h2>
              <p className="mt-1 text-xs text-[#65828B]">
                Jumlah sesi selesai per jenis aktivitas pembelajaran
              </p>
            </div>
            <Link
              href="/admin/hasil-pembelajaran"
              className="text-xs font-semibold text-[#2A7387] hover:underline"
            >
              Detail hasil
            </Link>
          </div>

          <div className="mt-6">
            {filteredSessions.length === 0 ? (
              <AdminEmptyState
                icon="bi-bar-chart"
                title="Belum ada sesi pada filter ini"
                description="Sesi pembelajaran siswa akan muncul di grafik setelah siswa menyelesaikan aktivitas Knowledge, Creativity, atau Self-Expression."
              />
            ) : (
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
            )}
          </div>
        </section>

      </div>

      {/* Aktivitas terbaru */}
      <section className="rounded-xl border border-[#D5E4E9] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0C3846]">
              Rekomendasi &amp; Sesi Terbaru
            </h2>
            <p className="mt-1 text-xs text-[#65828B]">
              Ringkasan sesi pembelajaran terbaru beserta penyesuaian adaptifnya
            </p>
          </div>
          <Link
            href="/admin/statistik"
            className="text-xs font-semibold text-[#2A7387] hover:underline"
          >
            Lihat statistik adaptasi
          </Link>
        </div>

        <div className="mt-5">
          {filteredSessions.length === 0 ? (
            <p className="text-sm text-[#65828B]">
              Belum ada sesi pembelajaran yang tercatat untuk filter ini.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredSessions.slice(0, 6).map((session) => {
                const studentName =
                  studentNameMap.get(session.user_id) ?? "Siswa terdaftar";
                const recMessage =
                  typeof session.adaptive_recommendation.message === "string"
                    ? session.adaptive_recommendation.message
                    : null;

                return (
                  <div
                    key={session.id}
                    className="flex flex-col gap-2 rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/siswa/${session.user_id}`}
                          className="text-sm font-bold text-[#0C3846] hover:text-[#2A7387] hover:underline"
                        >
                          {studentName}
                        </Link>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#2A7387] ring-1 ring-[#DCEBF0]">
                          {formatActivityLabel(session.activity_type)}
                        </span>
                      </div>
                      {recMessage && (
                        <p className="mt-1.5 text-xs leading-5 text-[#496C77]">
                          {recMessage}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <span className="inline-block rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#0C3846] ring-1 ring-[#DCEBF0]">
                        {formatDifficultyLabel(session.difficulty_after)} ·{" "}
                        {formatDifficultyChangeLabel(session.difficulty_change)}
                      </span>
                      <p className="mt-1 text-[11px] text-[#65828B]">
                        {new Date(session.completed_at).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
