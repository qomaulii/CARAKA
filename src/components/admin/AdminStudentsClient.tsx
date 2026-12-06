"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatActivityLabel } from "@/lib/admin/analytics";
import type { AdminDataset, GradeFilter } from "@/lib/admin/types";
import { AdminEmptyState, AdminErrorBanner } from "@/components/admin/AdminStateViews";

export default function AdminStudentsClient({
  dataset,
}: {
  dataset: AdminDataset;
}) {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("all");

  const sessionStatsByUser = useMemo(() => {
    const map = new Map<
      string,
      {
        totalSessions: number;
        lastCompletedAt: string | null;
        lastActivityType: AdminDataset["sessions"][number]["activity_type"] | null;
      }
    >();

    for (const session of dataset.sessions) {
      const existing = map.get(session.user_id);
      if (!existing) {
        map.set(session.user_id, {
          totalSessions: 1,
          lastCompletedAt: session.completed_at,
          lastActivityType: session.activity_type,
        });
      } else {
        existing.totalSessions += 1;
        if (
          !existing.lastCompletedAt ||
          new Date(session.completed_at).getTime() >
            new Date(existing.lastCompletedAt).getTime()
        ) {
          existing.lastCompletedAt = session.completed_at;
          existing.lastActivityType = session.activity_type;
        }
      }
    }

    return map;
  }, [dataset.sessions]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return dataset.students.filter((student) => {
      if (gradeFilter !== "all" && student.grade !== gradeFilter) {
        return false;
      }
      if (!query) return true;

      return (
        student.full_name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        (student.email ?? "").toLowerCase().includes(query)
      );
    });
  }, [dataset.students, gradeFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider text-[#2A7387] uppercase">
          Manajemen Siswa
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#0C3846] sm:text-3xl">
          Daftar Siswa Terdaftar
        </h1>
        <p className="mt-1 text-sm text-[#65828B]">
          Cari siswa berdasarkan nama, email wali, atau ID siswa serta tinjau
          riwayat perkembangan belajarnya.
        </p>
      </div>

      {dataset.studentsError && (
        <AdminErrorBanner message={dataset.studentsError} />
      )}
      {dataset.sessionsError && (
        <AdminErrorBanner message={dataset.sessionsError} />
      )}

      {/* Bar pencarian dan filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCEBF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <i
            className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-[#65828B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama siswa, email akun, atau ID siswa..."
            aria-label="Cari siswa"
            className="min-h-11 w-full rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] py-2 pr-4 pl-10 text-sm text-[#0C3846] outline-none focus:border-[#2A7387]"
          />
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="student-grade-filter"
            className="text-xs font-semibold text-[#65828B]"
          >
            Filter kelas:
          </label>
          <select
            id="student-grade-filter"
            value={String(gradeFilter)}
            onChange={(event) => {
              const val = event.target.value;
              setGradeFilter(
                val === "all" ? "all" : (Number(val) as 3 | 4 | 5 | 6),
              );
            }}
            className="min-h-11 rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] px-3 py-2 text-sm font-semibold text-[#0C3846] outline-none focus:border-[#2A7387]"
          >
            <option value="all">Semua kelas</option>
            {[3, 4, 5, 6].map((gradeValue) => (
              <option key={gradeValue} value={gradeValue}>
                Kelas {gradeValue}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <AdminEmptyState
          icon="bi-people"
          title="Tidak ada siswa yang sesuai"
          description={
            dataset.students.length === 0
              ? "Belum ada akun siswa yang terdaftar pada database."
              : "Coba ubah kata kunci pencarian atau pilih filter kelas lain."
          }
        />
      ) : (
        <>
          {/* Tabel desktop */}
          <div className="hidden overflow-hidden rounded-3xl border border-[#DCEBF0] bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-[#DCEBF0] bg-[#F7FBFC] text-xs font-bold text-[#65828B] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">ID Siswa</th>
                    <th className="px-5 py-3.5">Nama Siswa</th>
                    <th className="px-5 py-3.5">Kelas</th>
                    <th className="px-5 py-3.5">Email Akun</th>
                    <th className="px-5 py-3.5">Terdaftar</th>
                    <th className="px-5 py-3.5">Aktivitas Terakhir</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF5F7]">
                  {filteredStudents.map((student) => {
                    const stats = sessionStatsByUser.get(student.id);
                    return (
                      <tr key={student.id} className="hover:bg-[#F7FBFC]/60">
                        <td className="px-5 py-4 font-mono text-xs text-[#65828B]">
                          <span title={student.id}>
                            {student.id.slice(0, 8)}…
                          </span>
                        </td>
                        <td className="px-5 py-4 font-bold text-[#0C3846]">
                          {student.full_name}
                        </td>
                        <td className="px-5 py-4">
                          {student.grade !== null ? (
                            <span className="rounded-full bg-[#E4F4F8] px-3 py-1 text-xs font-semibold text-[#2A7387]">
                              Kelas {student.grade}
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#FFF8E8] px-3 py-1 text-xs font-semibold text-[#76551B]">
                              Belum diisi
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#496C77]">
                          {student.email ?? "Tidak tersedia"}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#65828B]">
                          {new Date(student.created_at).toLocaleDateString(
                            "id-ID",
                            { dateStyle: "medium" },
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#496C77]">
                          {stats?.lastCompletedAt ? (
                            <div>
                              <p className="font-semibold text-[#0C3846]">
                                {stats.lastActivityType
                                  ? formatActivityLabel(stats.lastActivityType)
                                  : "Sesi"}{" "}
                                ({stats.totalSessions} sesi)
                              </p>
                              <p className="text-[#65828B]">
                                {new Date(stats.lastCompletedAt).toLocaleString(
                                  "id-ID",
                                  { dateStyle: "medium", timeStyle: "short" },
                                )}
                              </p>
                            </div>
                          ) : (
                            <span className="text-[#65828B]">
                              Belum ada aktivitas
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/admin/siswa/${student.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C3846] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2A7387]"
                          >
                            Detail
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Kartu responsif untuk seluler */}
          <div className="space-y-3 md:hidden">
            {filteredStudents.map((student) => {
              const stats = sessionStatsByUser.get(student.id);
              return (
                <article
                  key={student.id}
                  className="rounded-2xl border border-[#DCEBF0] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-[#0C3846]">
                        {student.full_name}
                      </h2>
                      <p className="mt-0.5 font-mono text-[11px] text-[#65828B]">
                        ID: {student.id.slice(0, 8)}…
                      </p>
                    </div>
                    {student.grade !== null ? (
                      <span className="rounded-full bg-[#E4F4F8] px-3 py-1 text-xs font-semibold text-[#2A7387]">
                        Kelas {student.grade}
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#FFF8E8] px-3 py-1 text-xs font-semibold text-[#76551B]">
                        Belum diisi
                      </span>
                    )}
                  </div>

                  <dl className="mt-3 space-y-1.5 text-xs text-[#65828B]">
                    <div className="flex justify-between gap-2">
                      <dt>Email:</dt>
                      <dd className="break-all font-medium text-[#0C3846]">
                        {student.email ?? "Tidak tersedia"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Terdaftar:</dt>
                      <dd>
                        {new Date(student.created_at).toLocaleDateString(
                          "id-ID",
                          { dateStyle: "medium" },
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Aktivitas terakhir:</dt>
                      <dd className="text-right font-medium text-[#0C3846]">
                        {stats?.lastCompletedAt
                          ? new Date(stats.lastCompletedAt).toLocaleDateString(
                              "id-ID",
                              { dateStyle: "medium" },
                            )
                          : "Belum ada aktivitas"}
                      </dd>
                    </div>
                  </dl>

                  <Link
                    href={`/admin/siswa/${student.id}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0C3846] px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    Lihat detail pembelajaran
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
