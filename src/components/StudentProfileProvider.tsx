"use client";

import { createContext, useContext, type ReactNode } from "react";

export type StudentGrade = 3 | 4 | 5 | 6;

export interface StudentProfileContextValue {
  userId: string;
  fullName: string;
  grade: StudentGrade;
}

const StudentProfileContext = createContext<StudentProfileContextValue | null>(null);

export default function StudentProfileProvider({
  profile,
  children,
}: {
  profile: StudentProfileContextValue;
  children: ReactNode;
}) {
  return (
    <StudentProfileContext.Provider value={profile}>
      {children}
    </StudentProfileContext.Provider>
  );
}

export function useStudentProfile(): StudentProfileContextValue {
  const profile = useContext(StudentProfileContext);

  if (!profile) {
    throw new Error(
      "useStudentProfile harus digunakan di dalam StudentProfileProvider.",
    );
  }

  return profile;
}
