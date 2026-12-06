"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  computeCreativityMetrics,
  computeKnowledgeMetrics,
  computeSelfExpressionMetrics,
  formatActivityLabel,
  formatDifficultyChangeLabel,
  formatDifficultyLabel,
} from "@/lib/admin/analytics";
import type { AdminLearningSessionRow, AdminStudentRow } from "@/lib/admin/types";
import { AdminEmptyState, AdminErrorBanner } from "@/components/admin/AdminStateViews";

export default function AdminStudentDetailClient({
  student,
  sessions,
  error,
}: {
  student: AdminStudentRow;
  sessions: AdminLearningSessionRow[];
  error: string | null;
}) {
  const knowledge = useMemo(() => computeKnowledgeMetrics(sessions), [sessions]);
  const creativity = useMemo(() => computeCreativityMetrics(sessions), [sessions]);
  const selfExpression = useMemo(
    () => computeSelfExpressionMetrics(sessions),
    [sessions],
  );

  const lastActivity = sessions[0]?.completed_at ?? null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/siswa"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#2A7387] hover:underline"
        >
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Kembali ke daftar siswa
        </Link>
      </div>

      {error && <AdminErrorBanner message={error} />}

      {/* Profil Siswa */}
      <section className="rounded-3xl border border-[#DCEBF0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            {student.grade !== null ? (
              <span className="rounded-full bg-[#E4F4F8] px-3 py-1 text-xs font-bold text-[#2A7387]">
                Kelas {student.grade}
              </span>
            ) : (
              <span className="rounded-full bg-[#FFF8E8] px-3 py-1 text-xs font-bold text-[#76551B]">
                Kelas belum diisi
              </span>
            )}
            <h1 className="mt-3 text-2xl font-bold text-[#0C3846]">
              {student.full_name}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#65828B]">
              ID Siswa: {student.id}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F7FBFC] p-4 text-xs text-[#65828B]">
            <p>
              Email akun:{" "}
              <strong className="text-[#0C3846]">
                {student.email ?? "Tidak tersedia"}
              </strong>
            </p>
            <p className="mt-1">
              Terdaftar:{" "}
              <strong className="text-[#0C3846]">
                {new Date(student.created_at).toLocaleDateString("id-ID", {
                  dateStyle: "long",
                })}
              </strong>
            </p>
            <p className="mt-1">
              Aktivitas terakhir:{" "}
              <strong className="text-[#0C3846]">
                {lastActivity
                  ? new Date(lastActivity).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "Belum ada aktivitas"}
              </strong>
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan per Aktivitas */}
      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-3xl border border-[#DCEBF0] bg-white p-5">
          <p className="text-xs font-bold text-[#2A7387] uppercase">Knowledge</p>
          <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
            {knowledge.sessionCount} sesi
          </p>
          <dl className="mt-3 space-y-1 text-xs text-[#65828B]">
            <div className="flex justify-between">
              <dt>Soal dikerjakan:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {knowledge.totalQuestions}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Akurasi rata-rata:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {knowledge.averageAccuracy !== null
                  ? `${knowledge.averageAccuracy}%`
                  : "Belum ada data"}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-3xl border border-[#DCEBF0] bg-white p-5">
          <p className="text-xs font-bold text-[#94651B] uppercase">Creativity</p>
          <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
            {creativity.sessionCount} sesi
          </p>
          <dl className="mt-3 space-y-1 text-xs text-[#65828B]">
            <div className="flex justify-between">
              <dt>Rata-rata objek:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {creativity.averageObjectsIdentified !== null
                  ? creativity.averageObjectsIdentified
                  : "Belum ada data"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Kelengkapan alasan:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {creativity.reasonRate !== null
                  ? `${creativity.reasonRate}%`
                  : "Belum ada data"}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-3xl border border-[#DCEBF0] bg-white p-5">
          <p className="text-xs font-bold text-[#2A7387] uppercase">
            Self-Expression
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#0C3846]">
            {selfExpression.sessionCount} sesi
          </p>
          <dl className="mt-3 space-y-1 text-xs text-[#65828B]">
            <div className="flex justify-between">
              <dt>Dimensi rata-rata:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {selfExpression.averageDimensions !== null
                  ? `${selfExpression.averageDimensions} / 3`
                  : "Belum ada data"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Kelengkapan alasan:</dt>
              <dd className="font-semibold text-[#0C3846]">
                {selfExpression.reasonRate !== null
                  ? `${selfExpression.reasonRate}%`
                  : "Belum ada data"}
              </dd>
            </div>
          </dl>
        </article>
      </section>

      {/* Riwayat Sesi Siswa (Indikator Non-Pribadi) */}
      <section className="rounded-3xl border border-[#DCEBF0] bg-white p-6">
        <h2 className="text-lg font-bold text-[#0C3846]">
          Riwayat Sesi Pembelajaran ({sessions.length})
        </h2>
        <p className="mt-1 text-xs text-[#65828B]">
          Hanya menampilkan ringkasan indikator pembelajaran dan penyesuaian
          adaptif untuk menjaga privasi siswa.
        </p>

        <div className="mt-5">
          {sessions.length === 0 ? (
            <AdminEmptyState
              icon="bi-journal-text"
              title="Belum ada sesi tersinkronisasi"
              description="Siswa ini belum menyelesaikan sesi pembelajaran yang tersinkronisasi ke database."
            />
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => {
                const recMessage =
                  typeof session.adaptive_recommendation.message === "string"
                    ? session.adaptive_recommendation.message
                    : null;

                return (
                  <article
                    key={session.id}
                    className="rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#0C3846] px-3 py-1 text-xs font-semibold text-white">
                          {formatActivityLabel(session.activity_type)}
                        </span>
                        {session.category && (
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#496C77] ring-1 ring-[#DCEBF0]">
                            {session.category}
                          </span>
                        )}
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#2A7387] ring-1 ring-[#DCEBF0]">
                          {formatDifficultyLabel(session.difficulty_before)} →{" "}
                          {formatDifficultyLabel(session.difficulty_after)} (
                          {formatDifficultyChangeLabel(session.difficulty_change)})
                        </span>
                      </div>

                      <span className="text-xs text-[#65828B]">
                        {new Date(session.completed_at).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#496C77]">
                      {session.activity_type === "knowledge" && (
                        <>
                          <span>
                            Soal: <strong>{session.total_items ?? 0}</strong>
                          </span>
                          <span>
                            Benar: <strong>{session.correct_count ?? 0}</strong>
                          </span>
                          <span>
                            Akurasi:{" "}
                            <strong>
                              {session.accuracy !== null
                                ? `${Math.round(session.accuracy)}%`
                                : "-"}
                            </strong>
                          </span>
                        </>
                      )}

                      {session.activity_type === "creativity" && (
                        <>
                          <span>
                            Objek disebut:{" "}
                            <strong>
                              {typeof session.indicators.mentionedObjectCount ===
                              "number"
                                ? session.indicators.mentionedObjectCount
                                : (session.correct_count ?? 0)}
                            </strong>
                          </span>
                          <span>
                            Alasan:{" "}
                            <strong>
                              {session.indicators.hasReason === true
                                ? "Teridentifikasi"
                                : "Belum teridentifikasi"}
                            </strong>
                          </span>
                          <span>
                            Ragam ide:{" "}
                            <strong>
                              {typeof session.indicators.ideaVarietyCount ===
                              "number"
                                ? session.indicators.ideaVarietyCount
                                : 0}
                            </strong>
                          </span>
                        </>
                      )}

                      {session.activity_type === "self-expression" && (
                        <>
                          <span>
                            Pendapat/Perasaan:{" "}
                            <strong>
                              {session.indicators.hasOpinionExpression === true ||
                              session.indicators.hasFeelingExpression === true
                                ? "Ada"
                                : "Belum"}
                            </strong>
                          </span>
                          <span>
                            Tindakan:{" "}
                            <strong>
                              {session.indicators.hasActionChoice === true
                                ? "Ada"
                                : "Belum"}
                            </strong>
                          </span>
                          <span>
                            Alasan:{" "}
                            <strong>
                              {session.indicators.hasReason === true
                                ? "Ada"
                                : "Belum"}
                            </strong>
                          </span>
                          {typeof session.indicators.evaluationStatus ===
                            "string" && (
                            <span>
                              Status:{" "}
                              <strong>{session.indicators.evaluationStatus}</strong>
                            </span>
                          )}
                        </>
                      )}

                      {typeof session.duration_seconds === "number" && (
                        <span>
                          Durasi:{" "}
                          <strong>{session.duration_seconds} detik</strong>
                        </span>
                      )}
                    </div>

                    {recMessage && (
                      <p className="mt-2.5 rounded-xl bg-white px-3 py-2 text-xs leading-5 text-[#496C77]">
                        <strong>Adaptasi:</strong> {recMessage}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
