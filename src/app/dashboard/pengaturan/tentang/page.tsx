import Image from "next/image";
import Link from "next/link";
import SettingsSubpageHeader from "@/components/student/SettingsSubpageHeader";

export const metadata = { title: "Tentang CARAKA" };

const team = [
  { name: "Liya", image: "/images/liya.png", tone: "bg-[#E4F4F8]" },
  { name: "Annis", image: "/images/annis.png", tone: "bg-[#FFF3D9]" },
  { name: "Inaz", image: "/images/inaz.png", tone: "bg-[#E7F1E8]" },
];

export default function AboutInsideWorkspacePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SettingsSubpageHeader eyebrow="TENTANG CARAKA" title="Sebuah ruang untuk berani mencoba." description="Kenali gagasan, tujuan, dan tim yang mengembangkan ruang belajar kreatif CARAKA." />

      <section className="relative overflow-hidden rounded-[24px] border border-white/90 bg-[#E4F4F8]/65 p-6 shadow-[0_14px_38px_rgba(12,56,70,0.05)] sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[26px] border-white/65" />
        <p className="relative text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">CERITA DI BALIK CARAKA</p>
        <h2 className="relative mt-3 max-w-3xl text-2xl font-bold leading-tight tracking-tight text-[#0C3846] sm:text-4xl">Belajar seharusnya memberi ruang untuk tumbuh.</h2>
        <p className="relative mt-4 max-w-3xl text-[13px] leading-7 text-[#526F78]">CARAKA berangkat dari keyakinan bahwa setiap anak membutuhkan ruang untuk bertanya, mencoba, dan menyampaikan ide tanpa takut dibandingkan.</p>
        <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/90 bg-white/75 p-4"><i className="bi bi-lightbulb text-xl text-[#2876C7]" aria-hidden="true" /><p className="mt-2 text-[12px] font-bold text-[#0C3846]">Rasa ingin tahu</p><p className="mt-1 text-[10px] leading-5 text-[#718991]">Berani bertanya dan mencari tahu.</p></div>
          <div className="rounded-xl border border-white/90 bg-white/75 p-4"><i className="bi bi-stars text-xl text-[#EF6847]" aria-hidden="true" /><p className="mt-2 text-[12px] font-bold text-[#0C3846]">Ruang mencoba</p><p className="mt-1 text-[10px] leading-5 text-[#718991]">Ide tumbuh melalui proses.</p></div>
          <div className="rounded-xl border border-white/90 bg-white/75 p-4"><i className="bi bi-chat-heart text-xl text-[#57956B]" aria-hidden="true" /><p className="mt-2 text-[12px] font-bold text-[#0C3846]">Suara dihargai</p><p className="mt-1 text-[10px] leading-5 text-[#718991]">Setiap gagasan punya tempat.</p></div>
        </div>
      </section>

      <section className="rounded-[24px] border border-white/90 bg-white/82 p-6 shadow-[0_14px_38px_rgba(12,56,70,0.05)] sm:p-8">
        <p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">MENGAPA CARAKA HADIR</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
          <blockquote className="rounded-2xl bg-[#F7FBFC] p-5 font-editorial-serif text-xl leading-8 text-[#0C3846]">“Bertanya, mencoba, dan keliru adalah bagian dari perjalanan menemukan kemampuan diri.”</blockquote>
          <div className="space-y-4 text-[12px] leading-7 text-[#617B84]">
            <p>Setiap anak tumbuh dengan rasa ingin tahu, cara berpikir, dan keberanian yang berbeda. Namun, ketika takut melakukan kesalahan, sebagian anak memilih diam dan menyimpan idenya sendiri. Padahal, bertanya, mencoba, dan keliru merupakan bagian alami dari proses belajar.</p>
            <p>CARAKA menghadirkan ruang untuk menjawab pertanyaan, mengamati gambar, mengembangkan gagasan, dan menyampaikan pendapat. Setiap proses dihargai sebagai langkah untuk mengenali kemampuan diri.</p>
            <p>Melalui pengalaman belajar yang terarah, CARAKA ingin membantu anak memahami pengetahuan, menemukan ide dari pengamatan, serta menjelaskan alasan di balik pilihannya.</p>
          </div>
        </div>
      </section>

      <section className="rounded-[24px] border border-white/90 bg-[#F7FBFC]/85 p-6 shadow-[0_14px_38px_rgba(12,56,70,0.04)] sm:p-8">
        <div className="max-w-2xl"><p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">THE PEOPLE BEHIND CARAKA</p><h2 className="mt-2 text-xl font-bold text-[#0C3846]">Tiga nama, satu gagasan.</h2><p className="mt-2 text-[11px] leading-6 text-[#718991]">CARAKA dikembangkan oleh tiga orang yang ingin menghadirkan ruang belajar kreatif bagi anak-anak.</p></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {team.map((member) => (
            <article key={member.name} className="rounded-2xl border border-white bg-white p-3 shadow-[0_12px_30px_rgba(12,56,70,0.05)]">
              <div className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl ${member.tone}`}>
                <Image src={member.image} alt={`Foto ${member.name}, anggota pengembang CARAKA`} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-contain p-3" />
              </div>
              <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-4"><h3 className="text-[15px] font-bold text-[#0C3846]">{member.name}</h3><span className="text-[9px] font-bold tracking-[0.12em] text-[#82969D]">CARAKA</span></div>
            </article>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCEBF0] bg-white/75 p-5">
        <p className="text-[11px] text-[#718991]">Temukan langkah penggunaan dan jawaban atas pertanyaan umum pada panduan CARAKA.</p>
        <Link href="/dashboard/pengaturan/panduan" className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-[#0C3846] px-4 text-[11px] font-bold text-white transition hover:bg-[#2A7387]">Buka panduan <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
