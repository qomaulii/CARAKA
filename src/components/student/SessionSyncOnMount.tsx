"use client";

import { useEffect } from "react";
import { flushPendingLearningSessions } from "@/lib/learningSessionsSync";

export default function SessionSyncOnMount({ userId }: { userId: string }) {
  useEffect(() => {
    void flushPendingLearningSessions(userId);
  }, [userId]);
  return null;
}
