import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "Aktivitas Belajar" };

const cards = [
  {
    id: "knowledge",
    number: "01",
    label: "KNOWLEDGE",
    title: "Pahami hal baru.",
    description: "Asah pemahamanmu melalui pertanyaan dan tantangan bertahap.",
    note: "TANTANGAN BERTAHAP",
    image: "/images/knowledge.png",
    tone: "bg-[#E4F4F8]/90",
    accent: "#2876C7",
  },
  {
    id: "creativity",
    number: "02",
    label: "CREATIVITY",
    title: "Temukan ide baru.",
    description: "Amati gambar, kenali objek, dan kembangkan gagasanmu.",
    note: "EKSPLORASI VISUAL",
    image: "/images/creativity.png",
    tone: "bg-[#FFF3D9]/92",
    accent: "#EF6847",
  },
  {
    id: "self-expression",
    number: "03",
    label: "SELF-EXPRESSION",
    title: "Suaramu berarti.",
    description: "Sampaikan pendapat dan jelaskan alasan di balik pilihanmu melalui suara atau tulisan.",
    note: "SUARA DAN TULISAN",
    image: "/images/slef-expression.png",
    tone: "bg-[#E8F2E9]/92",
    accent: "#57956B",
  },
];

export default async function StudentActivitiesPage() {
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[20px] border border-white/90 bg-white/80 p-5 shadow-[0_12px_32px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border-[24px] border-[#E4F4F8]/80" />
        <p className="relative text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">RUANG BELAJAR</p>
        <h1 className="relative mt-2 max-w-2xl text-2xl font-bold tracking-[-0.025em] text-[#0C3846] sm:text-3xl">Pilih aktivitas yang ingin kamu jelajahi.</h1>
        <p className="relative mt-3 max-w-xl text-sm leading-6 text-[#65828B]">Tiga pengalaman untuk memahami, berkreasi, dan menyampaikan pikiran.</p>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {cards.slice(0, 2).map((card, index) => (
          <Link
            key={card.id}
            href={`/aktivitas/${card.id}`}
            className={`glass-card group relative flex min-h-[205px] flex-col overflow-hidden rounded-[18px] border border-white/90 p-4 shadow-[0_10px_28px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:p-5 ${card.tone}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3"><span className="font-serif text-2xl italic" style={{ color: card.accent }}>{card.number}</span><span className="text-[10px] font-bold tracking-[0.17em] text-[#58727B]">{card.label}</span></div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/90 bg-white/70 text-[#0C3846]"><i className={`bi ${index === 0 ? "bi-lightbulb" : "bi-palette"}`} /></span>
            </div>
            <div className="mt-3 flex flex-1 items-center justify-between gap-3 sm:gap-5">
              <div className="min-w-0 max-w-[65%]">
                <h2 className="text-xl font-bold tracking-tight text-[#0C3846] sm:text-2xl">{card.title}</h2>
                <p className="mt-2 text-xs leading-5 text-[#58727B] sm:text-sm sm:leading-6">{card.description}</p>
              </div>
              <Image src={card.image} alt="" width={170} height={140} className="h-auto w-[112px] shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-105 sm:w-[145px]" />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/75 pt-4">
              <span className="text-[9px] font-bold tracking-[0.13em] text-[#789099]">{card.note}</span>
              <span className="inline-flex shrink-0 items-center gap-2 text-xs font-bold text-[#0C3846]">Mulai aktivitas <i className="bi bi-arrow-up-right transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </div>
          </Link>
        ))}

        <div className="md:col-span-2">
          {(() => {
            const card = cards[2];
            return (
              <Link href={`/aktivitas/${card.id}`} className={`glass-card group relative flex min-h-[170px] items-center justify-between gap-5 overflow-hidden rounded-[18px] border border-white/90 p-4 shadow-[0_10px_28px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:px-6 ${card.tone}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3"><span className="font-serif text-2xl italic" style={{ color: card.accent }}>{card.number}</span><span className="text-[10px] font-bold tracking-[0.17em] text-[#58727B]">{card.label}</span></div>
                  <h2 className="mt-3 text-xl font-bold tracking-tight text-[#0C3846] sm:text-2xl">{card.title}</h2>
                  <p className="mt-2 max-w-2xl text-xs leading-5 text-[#58727B] sm:text-sm sm:leading-6">{card.description}</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#0C3846]">Mulai bercerita <i className="bi bi-arrow-up-right transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div>
                </div>
                <Image src={card.image} alt="" width={190} height={150} className="h-auto w-[112px] shrink-0 object-contain transition-transform duration-500 ease-out group-hover:scale-105 sm:w-[170px]" />
              </Link>
            );
          })()}
        </div>
      </section>
    </div>
  );
}
