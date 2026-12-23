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
): string {
  // Tingkat belajar sekarang berlaku per akun dan kategori, bukan per kelas.
  return userId
    ? `cakara:user:${userId}:knowledge-level:${category}`
    : `cakara_knowledge_level_${category}`;
}

export function getLegacyKnowledgeLevelStorageKeys(
  category: string,
  userId?: string,
): string[] {
  // Baca format lama satu kali agar progres siswa tidak hilang setelah migrasi.
  if (!userId) return [];
  return [3, 4, 5, 6].map(
    (grade) => `cakara:user:${userId}:knowledge-level:grade-${grade}:${category}`,
  );
}
