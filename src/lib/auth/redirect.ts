// PERUBAHAN: Cegah open redirect dengan hanya menerima path internal.
export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/aktivitas",
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("\r") ||
    value.includes("\n")
  ) {
    return fallback;
  }

  return value;
}
