import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealOnScroll from "@/components/RevealOnScroll";

export const metadata: Metadata = {
  title: "Tentang CARAKA",
  description:
    "Kenali cerita, pendekatan belajar, dan tiga aktivitas kreatif di CARAKA.",
};

const learningPaths = [
  {
    number: "01",
    name: "KNOWLEDGE",
    title: "Pahami hal baru.",
    description:
      "Asah pemahaman melalui pertanyaan dan tantangan yang mengikuti perkembangan belajar.",
    image: "/images/knowledge.png",
    imageAlt: "Ilustrasi pengetahuan dan proses berpikir",
    href: "/aktivitas/knowledge",
    tint: "bg-[#E4F4F8]/80",
    accent: "text-[#2876C7]",
    tag: "BERPIKIR",
  },
  {
    number: "02",
    name: "CREATIVITY",
    title: "Temukan ide baru.",
    description:
      "Amati gambar, kenali objek, dan kembangkan gagasan dari hal yang kamu lihat.",
    image: "/images/creativity.png",
    imageAlt: "Ilustrasi aktivitas dan alat kreativitas",
    href: "/aktivitas/creativity",
    tint: "bg-[#FFF3D9]/85",
    accent: "text-[#EF6847]",
    tag: "BERKREASI",
  },
  {
    number: "03",
    name: "SELF-EXPRESSION",
    title: "Suaramu berarti.",
    description:
      "Sampaikan pendapat dan jelaskan alasan di balik pilihanmu melalui suara atau tulisan.",
    image: "/images/slef-expression.png",
    imageAlt: "Ilustrasi anak menyampaikan ide dan pendapat",
    href: "/aktivitas/self-expression",
    tint: "bg-[#E8F2E9]/85",
    accent: "text-[#57956B]",
    tag: "BEREKSPRESI",
  },
];

const faqs = [
  {
    question: "Apa itu CARAKA?",
    answer:
      "CARAKA adalah ruang belajar kreatif yang menghadirkan aktivitas untuk membantu siswa memahami pengetahuan, mengembangkan ide, dan menyampaikan pendapat.",
  },
  {
    question: "Siapa yang dapat menggunakan CARAKA?",
    answer:
      "CARAKA ditujukan untuk siswa sekolah dasar, terutama kelas 3 sampai kelas 6, dengan aktivitas yang disesuaikan menurut jenjang belajar.",
  },
  {
    question: "Apa saja aktivitas yang tersedia?",
    answer:
      "Ada tiga aktivitas utama, yaitu Knowledge untuk melatih pemahaman, Creativity untuk mengembangkan ide dari pengamatan visual, dan Self-Expression untuk menyampaikan pendapat serta alasan.",
  },
  {
    question: "Apakah kelas harus diisi saat mendaftar?",
    answer:
      "Tidak. Kelas dapat dilengkapi setelah masuk melalui halaman Profil. Siswa perlu melengkapi kelas sebelum memulai aktivitas yang membutuhkan penyesuaian materi.",
  },
];

const team = [
  { name: "Liya", initial: "L", color: "bg-[#E4F4F8] text-[#0C3846]", accent: "#2876C7" },
  { name: "Annis", initial: "A", color: "bg-[#FFF3D9] text-[#0C3846]", accent: "#EF6847" },
  { name: "Inaz", initial: "I", color: "bg-[#E8F2E9] text-[#0C3846]", accent: "#57956B" },
];

export default function TentangPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F7FBFC] text-[#0C3846]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ABOUT HERO: visual pembuka dan ilustrasi utama */}
        <section className="relative isolate overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full bg-[#E4F4F8]/75 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-[28%] h-[300px] w-[300px] rounded-full bg-[#FFF3D9]/60 blur-3xl"
          />

          <div className="container-caraka relative grid min-h-[560px] items-center gap-8 py-14 sm:py-18 lg:min-h-[620px] lg:grid-cols-12 lg:gap-5 lg:py-20">
            <RevealOnScroll durationMs={900} className="relative z-10 lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                OUR STORY · RUANG BELAJAR KREATIF
              </p>
              <h1 className="mt-5 max-w-[720px] text-4xl leading-[1.08] font-bold tracking-[-0.04em] text-[#0C3846] sm:text-5xl lg:text-[58px]">
                Sebuah ruang untuk{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  berani mencoba.
                </span>
              </h1>
              <p className="mt-6 max-w-[590px] text-base leading-8 text-[#526F78] sm:text-lg">
                Kami percaya setiap anak punya rasa ingin tahu, ide, dan cara
                bercerita yang layak mendapat ruang untuk tumbuh.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="#cerita-caraka"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#0C3846] px-6 text-sm font-semibold text-white transition duration-[350ms] hover:-translate-y-0.5 hover:bg-[#2A7387]"
                >
                  Kenali cerita kami
                  <i className="bi bi-arrow-down-right" aria-hidden="true" />
                </Link>
                <Link
                  href="/aktivitas"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#C8DDE4] bg-white/75 px-6 text-sm font-semibold text-[#0C3846] backdrop-blur-md transition duration-[350ms] hover:-translate-y-0.5 hover:border-[#2A7387] hover:bg-white"
                >
                  Lihat aktivitas
                </Link>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={140} durationMs={900} className="relative lg:col-span-6">
              <div className="relative mx-auto min-h-[330px] w-full max-w-[650px] sm:min-h-[410px] lg:min-h-[490px]">
                <div
                  aria-hidden="true"
                  className="absolute right-[9%] top-[8%] h-[76%] w-[76%] rounded-[42%_58%_55%_45%] border border-white/90 bg-white/40 shadow-[0_28px_90px_-45px_rgba(12,56,70,0.3)] backdrop-blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="absolute bottom-[10%] left-[5%] h-[112px] w-[112px] rounded-full border border-[#F2C04E]/45 bg-[#FFF3D9]/55 blur-[1px]"
                />
                <Image
                  src="/images/caraka-children-hero.webp"
                  alt="Ilustrasi anak-anak berjalan bersama menuju pengalaman belajar baru"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 48vw"
                  className="relative z-10 object-contain object-center drop-shadow-[0_24px_28px_rgba(12,56,70,0.12)]"
                />
                <div className="glass-card absolute bottom-[5%] left-[2%] z-20 hidden max-w-[220px] rounded-2xl border border-white/80 bg-white/75 p-4 backdrop-blur-xl sm:block">
                  <p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                    CARAKA
                  </p>
                  <p className="mt-1 text-sm leading-6 font-semibold text-[#0C3846]">
                    Ruang untuk bertanya, mencoba, dan bertumbuh.
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* STORY: teks panjang disajikan editorial dengan panel kutipan glass */}
        <section id="cerita-caraka" className="section-motion border-b border-[#DCEBF0] bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12 lg:gap-14">
            <RevealOnScroll durationMs={800} className="lg:col-span-4">
              <p className="text-xs font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                MENGAPA CARAKA HADIR
              </p>
              <h2 className="mt-4 text-3xl leading-[1.14] font-bold tracking-[-0.03em] text-[#0C3846] sm:text-4xl">
                Setiap anak punya cara sendiri untuk berkembang.
              </h2>
              <div className="glass-card mt-8 rounded-2xl border border-white/90 bg-[#E4F4F8]/65 p-6 backdrop-blur-xl sm:p-7">
                <span className="font-editorial-serif text-4xl leading-none text-[#2A7387]">“</span>
                <p className="mt-2 font-editorial-serif text-xl leading-8 text-[#0C3846]">
                  Bertanya, mencoba, dan keliru merupakan bagian alami dari proses belajar.
                </p>
                <div className="mt-5 h-[3px] w-12 rounded-full bg-[#EF6847]" />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={140} durationMs={800} className="space-y-6 lg:col-span-8 lg:pt-2">
              <p className="text-base leading-8 text-[#526F78] sm:text-[17px]">
                Setiap anak tumbuh dengan rasa ingin tahu, cara berpikir, dan
                keberanian yang berbeda. Namun, ketika takut melakukan kesalahan,
                sebagian anak memilih diam dan menyimpan idenya sendiri. Padahal,
                bertanya, mencoba, dan keliru merupakan bagian alami dari proses
                belajar.
              </p>
              <p className="rounded-r-2xl border-l-[3px] border-[#EF6847] bg-[#FFF3D9]/55 px-5 py-4 text-base leading-8 font-medium text-[#0C3846] sm:px-7 sm:text-[17px]">
                CARAKA lahir dari keyakinan bahwa setiap anak membutuhkan ruang
                untuk mencoba tanpa takut dibandingkan. Di dalamnya, siswa dapat
                menjawab pertanyaan, mengamati gambar, mengembangkan gagasan, dan
                menyampaikan pendapat. Setiap proses dihargai sebagai langkah
                kecil untuk mengenali kemampuan diri.
              </p>
              <p className="text-base leading-8 text-[#526F78] sm:text-[17px]">
                Melalui Knowledge, Creativity, dan Self-Expression, CARAKA
                menghadirkan tiga pengalaman belajar yang saling melengkapi.
                Siswa diajak memahami pengetahuan, menemukan ide dari pengamatan,
                serta menjelaskan alasan di balik pilihannya. CARAKA ingin
                membantu mereka tumbuh menjadi pembelajar yang ingin tahu,
                percaya diri, dan berani bersuara.
              </p>
            </RevealOnScroll>
          </div>
        </section>

        {/* TIGA PENGALAMAN: ilustrasi Canva, glassmorphism, stagger reveal */}
        <section className="relative overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-20 h-[340px] w-[340px] rounded-full bg-[#E4F4F8]/75 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 bottom-0 h-[300px] w-[300px] rounded-full bg-[#FFF3D9]/65 blur-3xl" />

          <div className="container-caraka relative">
            <RevealOnScroll durationMs={800} className="mb-10 max-w-3xl sm:mb-12">
              <p className="text-xs font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                TIGA JALUR BELAJAR
              </p>
              <h2 className="mt-3 text-3xl leading-[1.14] font-bold tracking-[-0.03em] text-[#0C3846] sm:text-4xl lg:text-[46px]">
                Belajar, berkarya, dan menyampaikan isi pikiran.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#65828B]">
                Tiga aktivitas saling melengkapi untuk memberi ruang pada proses
                belajar yang berbeda.
              </p>
            </RevealOnScroll>

            <div className="grid gap-5 lg:grid-cols-12">
              {learningPaths.map((path, index) => (
                <RevealOnScroll
                  key={path.name}
                  delayMs={index * 140}
                  durationMs={800}
                  className={index === 0 ? "lg:col-span-4" : index === 1 ? "lg:col-span-4" : "lg:col-span-4"}
                >
                  <Link
                    href={path.href}
                    className={`glass-card group relative flex h-full min-h-[410px] flex-col overflow-hidden rounded-[26px] border border-white/90 ${path.tint} p-6 backdrop-blur-xl sm:p-7`}
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`font-editorial-serif text-2xl ${path.accent}`}>
                          {path.number}
                        </span>
                        <span className="text-[10px] font-extrabold tracking-[0.17em] text-[#526F78]">
                          {path.name}
                        </span>
                      </div>
                      <span className="rounded-full border border-white/90 bg-white/75 px-3 py-1.5 text-[9px] font-bold tracking-[0.12em] text-[#0C3846] backdrop-blur-md">
                        {path.tag}
                      </span>
                    </div>

                    <div className="activity-art relative mt-4 flex flex-1 items-center justify-center">
                      <div className="relative h-[175px] w-full max-w-[260px] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]">
                        <Image
                          src={path.image}
                          alt={path.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 80vw, 26vw"
                          className="object-contain drop-shadow-[0_16px_18px_rgba(12,56,70,0.1)]"
                        />
                      </div>
                    </div>

                    <div className="relative z-10 mt-3 border-t border-white/80 pt-5">
                      <h3 className="text-2xl font-bold tracking-tight text-[#0C3846]">
                        {path.title}
                      </h3>
                      <p className="mt-2 min-h-[56px] text-sm leading-6 text-[#526F78]">
                        {path.description}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#0C3846] transition-colors group-hover:text-[#2A7387]">
                        Jelajahi aktivitas
                        <i className="bi bi-arrow-up-right transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* PEOPLE: identitas tim, tanpa membuat foto atau jabatan fiktif */}
        <section className="border-b border-[#DCEBF0] bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12 lg:items-end">
            <RevealOnScroll durationMs={800} className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                THE PEOPLE BEHIND CARAKA
              </p>
              <h2 className="mt-3 text-3xl leading-[1.14] font-bold tracking-[-0.03em] text-[#0C3846] sm:text-4xl">
                Tiga nama, satu gagasan.
              </h2>
              <p className="mt-4 max-w-md text-base leading-7 text-[#65828B]">
                CARAKA dikembangkan oleh tiga orang yang ingin menghadirkan ruang
                belajar kreatif bagi anak-anak.
              </p>
            </RevealOnScroll>

            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
              {team.map((member, index) => (
                <RevealOnScroll key={member.name} delayMs={index * 140} durationMs={800}>
                  <div className="glass-card flex min-h-[172px] flex-col justify-between rounded-2xl border border-white bg-white/75 p-5 backdrop-blur-xl sm:p-6">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ${member.color}`}>
                      {member.initial}
                    </div>
                    <div className="mt-7 flex items-end justify-between gap-2">
                      <p className="text-xl font-bold tracking-tight text-[#0C3846]">{member.name}</p>
                      <span className="mb-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: member.accent }} />
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ: native details agar ringan dan tetap dapat diakses */}
        <section id="faq" className="section-motion bg-[#E4F4F8]/55 py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12 lg:gap-14">
            <RevealOnScroll durationMs={800} className="lg:col-span-4">
              <p className="text-xs font-bold tracking-[0.16em] text-[#2A7387] uppercase">
                FAQ
              </p>
              <h2 className="mt-3 text-3xl leading-[1.14] font-bold tracking-[-0.03em] text-[#0C3846] sm:text-4xl">
                Ada yang ingin kamu ketahui?
              </h2>
              <p className="mt-4 text-base leading-7 text-[#65828B]">
                Temukan jawaban singkat tentang CARAKA dan aktivitas belajarnya.
              </p>
            </RevealOnScroll>

            <div className="space-y-3 lg:col-span-8">
              {faqs.map((faq, index) => (
                <RevealOnScroll key={faq.question} delayMs={index * 100} durationMs={750}>
                  <details className="glass-card group rounded-2xl border border-white/90 bg-white/75 px-5 py-5 backdrop-blur-xl open:bg-white/95 sm:px-7">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-[#0C3846] marker:hidden sm:text-lg [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E4F4F8] text-[#2A7387] transition-transform duration-500 group-open:rotate-45">
                        <i className="bi bi-plus-lg" aria-hidden="true" />
                      </span>
                    </summary>
                    <p className="max-w-3xl pt-4 pr-8 text-sm leading-7 text-[#526F78] sm:text-base">
                      {faq.answer}
                    </p>
                  </details>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
