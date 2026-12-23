export type DevelopmentLevel = {
  label: string;
  description: string;
  tone: "sky" | "teal" | "green" | "amber" | "violet";
};

export function getDevelopmentLevel(score: number): DevelopmentLevel {
  const value = Math.max(0, Math.min(100, Math.round(score)));

  if (value >= 85) {
    return {
      label: "Sangat berkembang",
      description: "Kamu sudah menunjukkan kemampuan yang kuat. Terus gunakan kemampuan ini dalam tantangan berikutnya.",
      tone: "violet",
    };
  }
  if (value >= 70) {
    return {
      label: "Berkembang dengan baik",
      description: "Kamu sudah menguasai banyak bagian penting dan siap mencoba tantangan yang lebih beragam.",
      tone: "green",
    };
  }
  if (value >= 50) {
    return {
      label: "Terus berkembang",
      description: "Kamu sudah memiliki beberapa kemampuan penting. Latihan berikutnya akan membantumu semakin percaya diri.",
      tone: "teal",
    };
  }
  if (value >= 30) {
    return {
      label: "Mulai berkembang",
      description: "Kamu sudah memulai langkah yang baik. Cobalah mengembangkan jawabanmu sedikit demi sedikit.",
      tone: "amber",
    };
  }
  return {
    label: "Sedang memulai",
    description: "Terima kasih sudah mencoba. Kita akan berlatih secara bertahap agar kemampuanmu semakin berkembang.",
    tone: "sky",
  };
}
