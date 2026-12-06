// PERUBAHAN: Pisahkan data adaptasi dan riwayat pada browser yang digunakan beberapa akun.
export function getUserScopedStorageKey(
  userId: string | undefined,
  key: string,
): string {
  // Pemanggilan tanpa userId tetap membaca format lama untuk menjaga kompatibilitas.
  return userId ? `cakara:user:${userId}:${key}` : `cakara:${key}`;
}

export function getKnowledgeLevelStorageKey(
  category: string,
  userId?: string,
  grade?: number,
): string {
  // PERUBAHAN: Kelas ikut menjadi bagian key agar pergantian kelas tidak memakai tingkat belajar lama.
  return userId
    ? `cakara:user:${userId}:knowledge-level:grade-${grade ?? "unknown"}:${category}`
    : `cakara_knowledge_level_${category}`;
}
