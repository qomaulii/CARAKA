import Image from "next/image";
import Link from "next/link";
import type { Activity } from "@/data/activities";

const activityVisuals: Record<
  Activity["id"],
  { src: string; alt: string; surface: string; imageHeight: string }
> = {
  knowledge: {
    src: "/images/knowledge.png",
    alt: "Ilustrasi otak dan lampu ide untuk aktivitas Knowledge",
    surface: "bg-[#E4F4F8]/75",
    imageHeight: "h-[148px] sm:h-[176px]",
  },
  creativity: {
    src: "/images/creativity.png",
    alt: "Ilustrasi palet dan kuas untuk aktivitas Creativity",
    surface: "bg-[#FFF3D9]/80",
    imageHeight: "h-[148px] sm:h-[176px]",
  },
  "self-expression": {
    src: "/images/slef-expression.png",
    alt: "Ilustrasi gelembung percakapan untuk aktivitas Self-Expression",
    surface: "bg-[#DCEBF0]/80",
    imageHeight: "h-[170px] sm:h-[210px]",
  },
};

export default function ActivityCard({ activity }: { activity: Activity }) {
  const isWide = activity.id === "self-expression";
  const visual = activityVisuals[activity.id];

  return (
    <Link
      href={`/aktivitas/${activity.id}`}
      className={`glass-card group relative block h-full overflow-hidden rounded-[24px] border border-white/90 bg-white/78 p-5 shadow-[0_16px_42px_-30px_rgba(12,56,70,0.28)] backdrop-blur-xl sm:p-7 ${
        isWide ? "min-h-[250px]" : "min-h-[330px]"
      }`}
    >
      <div
        className={`grid h-full items-center gap-4 ${
          isWide
            ? "lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8"
            : "grid-cols-[minmax(0,1fr)_112px] sm:grid-cols-[minmax(0,1fr)_150px]"
        }`}
      >
        <div className="flex h-full min-w-0 flex-col items-start">
          <div className="flex w-full items-center justify-between gap-3">
            <span className="text-[11px] font-bold tracking-[0.14em] text-[#2A7387] uppercase sm:text-xs">
              {activity.number} · {activity.title}
            </span>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${activity.color} ${activity.iconColor}`}
            >
              <i className={`bi ${activity.icon} text-lg`} aria-hidden="true" />
            </span>
          </div>

          <h2 className={`mt-6 font-bold tracking-tight text-[#0C3846] ${isWide ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
            {activity.id === "knowledge"
              ? "Pahami hal baru."
              : activity.id === "creativity"
                ? "Temukan ide baru."
                : "Suaramu berarti."}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#607D86] sm:text-base sm:leading-7">
            {activity.id === "knowledge"
              ? "Asah pemahamanmu melalui pertanyaan dan tantangan yang bertahap."
              : activity.id === "creativity"
                ? "Amati gambar, kenali objek, dan kembangkan gagasan dari hal yang kamu lihat."
                : "Sampaikan pendapat dan jelaskan alasan di balik pilihanmu melalui suara atau tulisan."}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
            {activity.id === "knowledge" && (
              <span className="rounded-full bg-[#E4F4F8] px-3 py-1.5 text-xs font-semibold text-[#0C3846]">
                Kuis adaptif
              </span>
            )}
            {activity.id === "creativity" && (
              <span className="rounded-full bg-[#FFF3D9] px-3 py-1.5 text-xs font-semibold text-[#72511C]">
                Stimulus visual
              </span>
            )}
            {activity.id === "self-expression" && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#0C3846]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-3 py-1.5">
                  <i className="bi bi-mic text-[#2A7387]" aria-hidden="true" />
                  Suara
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-3 py-1.5">
                  <i className="bi bi-pencil text-[#2A7387]" aria-hidden="true" />
                  Tulisan
                </span>
              </div>
            )}
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0C3846] transition-colors duration-[350ms] group-hover:text-[#2A7387]">
              Mulai {activity.title}
              <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className={`flex items-center justify-center overflow-hidden rounded-[20px] p-2 ${visual.surface} ${isWide ? "min-h-[180px] lg:min-h-[210px]" : "min-h-[160px] sm:min-h-[190px]"}`}>
          <Image
            src={visual.src}
            alt={visual.alt}
            width={280}
            height={220}
            sizes={isWide ? "(max-width: 1024px) 40vw, 280px" : "(max-width: 640px) 32vw, 180px"}
            className={`${visual.imageHeight} w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.035]`}
          />
        </div>
      </div>
    </Link>
  );
}
