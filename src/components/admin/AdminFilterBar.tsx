"use client";

import type { GradeFilter, PeriodFilter } from "@/lib/admin/types";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "all", label: "Semua waktu" },
  { value: "7d", label: "7 hari terakhir" },
  { value: "30d", label: "30 hari terakhir" },
  { value: "90d", label: "90 hari terakhir" },
];

const GRADE_OPTIONS: { value: GradeFilter; label: string }[] = [
  { value: "all", label: "Semua kelas" },
  { value: 3, label: "Kelas 3" },
  { value: 4, label: "Kelas 4" },
  { value: 5, label: "Kelas 5" },
  { value: 6, label: "Kelas 6" },
];

export default function AdminFilterBar({
  period,
  grade,
  onPeriodChange,
  onGradeChange,
}: {
  period: PeriodFilter;
  grade: GradeFilter;
  onPeriodChange: (next: PeriodFilter) => void;
  onGradeChange: (next: GradeFilter) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DCEBF0] bg-white p-3.5">
      <div className="flex items-center gap-2">
        <label
          htmlFor="admin-period-filter"
          className="text-xs font-semibold text-[#65828B]"
        >
          Periode:
        </label>
        <select
          id="admin-period-filter"
          value={period}
          onChange={(event) => onPeriodChange(event.target.value as PeriodFilter)}
          className="rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] px-3 py-2 text-xs font-semibold text-[#0C3846] outline-none focus:border-[#2A7387]"
        >
          {PERIOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="admin-grade-filter"
          className="text-xs font-semibold text-[#65828B]"
        >
          Kelas:
        </label>
        <select
          id="admin-grade-filter"
          value={String(grade)}
          onChange={(event) => {
            const val = event.target.value;
            onGradeChange(val === "all" ? "all" : (Number(val) as 3 | 4 | 5 | 6));
          }}
          className="rounded-xl border border-[#DCEBF0] bg-[#F7FBFC] px-3 py-2 text-xs font-semibold text-[#0C3846] outline-none focus:border-[#2A7387]"
        >
          {GRADE_OPTIONS.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
