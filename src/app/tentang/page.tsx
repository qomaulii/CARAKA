import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealOnScroll from "@/components/RevealOnScroll";

export const metadata: Metadata = {
  title: "Tentang CARAKA",
  description:
    "Cerita dan tim pengembang di balik ruang belajar kreatif CARAKA.",
};

const teamMembers = [
  { name: "Liya", image: "/images/liya.png", accent: "bg-[#E4F4F8]" },
  { name: "Annis", image: "/images/annis.png", accent: "bg-[#FFF3D9]" },
  { name: "Inaz", image: "/images/inaz.png", accent: "bg-[#E7F1E8]" },
];

const faqs = [
  {
    question: "Apa itu CARAKA?",
    answer:
      "CARAKA adalah ruang belajar kreatif berbasis web yang mendampingi siswa sekolah dasar untuk memahami pengetahuan, mengembangkan ide, dan menyampaikan pendapat.",
  },
  {
    question: "Siapa yang dapat menggunakan CARAKA?",
    answer:
      "CARAKA dirancang sebagai ruang belajar kreatif bagi siswa sekolah dasar. Tantangan disesuaikan berdasarkan respons dan perkembangan hasil aktivitas, bukan kelas sekolah.",
  },
  {
    question: "Apakah saya harus memilih tingkat belajar saat mulai?",
    answer:
      "Tidak. CARAKA tidak meminta informasi kelas untuk menentukan kemampuan. Siswa dapat langsung memulai dari aktivitas sederhana, lalu tantangan disesuaikan berdasarkan hasil pengerjaan.",
  },
  {
    question: "Bagaimana cara memulai aktivitas?",
    answer:
      "Pilih aktivitas yang ingin dicoba. Siswa perlu masuk menggunakan akun terlebih dahulu; pengguna yang belum memiliki akun dapat mendaftar sebagai siswa.",
  },
];

export default function TentangPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC] text-[#0C3846]">
      <SiteHeader />

      <main id="main-content" className="flex-1 overflow-x-clip">
        {/* HERO TENTANG: komposisi abstrak, berbeda dari hero homepage */}
        <section className="relative isolate overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-[420px] w-[420px] rounded-full border border-[#2A7387]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-10 top-8 h-[290px] w-[290px] rounded-full border border-[#2A7387]/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-[38%] h-[300px] w-[300px] rotate-12 rounded-[72px] bg-[#FFF3D9]/55 blur-3xl"
          />

          <div className="container-caraka relative grid min-h-[500px] items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
            <RevealOnScroll className="relative z-10 lg:col-span-7">
              <p className="text-xs font-bold tracking-[0.15em] text-[#2A7387] uppercase">
                CERITA DI BALIK CARAKA
              </p>
              <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-bold tracking-tight text-[#0C3846] sm:text-5xl lg:text-[58px]">
                Sebuah ruang untuk{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  berani mencoba.
                </span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#526F78] sm:text-lg">
                CARAKA berangkat dari keyakinan bahwa setiap anak membutuhkan
                ruang untuk bertanya, mencoba, dan menyampaikan ide tanpa takut
                dibandingkan.
              </p>
              <Link
                href="#cerita-kami"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] transition-colors duration-[400ms] hover:text-[#2A7387]"
              >
                Baca cerita kami
                <i className="bi bi-arrow-down-short text-lg" aria-hidden="true" />
              </Link>
            </RevealOnScroll>

            {/* Elemen geometris dan glass; tidak memakai ilustrasi homepage */}
            <RevealOnScroll delayMs={140} className="relative mx-auto min-h-[320px] w-full max-w-[470px] lg:col-span-5">
              <div
                aria-hidden="true"
                className="absolute left-[12%] top-[8%] h-[210px] w-[210px] rounded-full bg-[#E4F4F8]"
              />
              <div
                aria-hidden="true"
                className="absolute right-[8%] top-[18%] h-[128px] w-[128px] rotate-12 rounded-[34px] bg-[#FFF3D9]"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-[4%] left-[25%] h-[130px] w-[130px] -rotate-12 rounded-[34px] bg-[#E7F1E8]"
              />

              <div className="glass-card absolute left-[3%] top-[12%] z-10 flex w-[68%] items-center gap-4 rounded-[22px] border border-white/90 bg-white/88 p-5 shadow-[0_18px_50px_-28px_rgba(12,56,70,0.35)] backdrop-blur-2xl sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4F4F8] text-[#2876C7]">
                  <i className="bi bi-lightbulb text-2xl" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0C3846]">Rasa ingin tahu</p>
                  <p className="mt-1 text-xs leading-5 text-[#65828B]">Berani bertanya dan mencari tahu</p>
                </div>
              </div>

              <div className="glass-card absolute right-[1%] top-[42%] z-20 flex w-[72%] items-center gap-4 rounded-[22px] border border-white/90 bg-white/90 p-5 shadow-[0_18px_50px_-28px_rgba(12,56,70,0.32)] backdrop-blur-2xl sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF3D9] text-[#EF6847]">
                  <i className="bi bi-stars text-2xl" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0C3846]">Ruang untuk mencoba</p>
                  <p className="mt-1 text-xs leading-5 text-[#65828B]">Ide tumbuh melalui proses</p>
                </div>
              </div>

              <div className="glass-card absolute bottom-[2%] left-[12%] z-30 flex w-[66%] items-center gap-4 rounded-[22px] border border-white/90 bg-white/90 p-5 shadow-[0_18px_50px_-28px_rgba(12,56,70,0.32)] backdrop-blur-2xl sm:p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E7F1E8] text-[#57956B]">
                  <i className="bi bi-chat-heart text-2xl" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0C3846]">Suara yang dihargai</p>
                  <p className="mt-1 text-xs leading-5 text-[#65828B]">Setiap gagasan punya tempat</p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* CERITA LENGKAP: informasi khusus halaman Tentang */}
        <section id="cerita-kami" className="border-b border-[#DCEBF0] bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12 lg:gap-14">
            <RevealOnScroll className="lg:col-span-4">
              <p className="text-xs font-bold tracking-[0.15em] text-[#2A7387] uppercase">
                MENGAPA CARAKA HADIR
              </p>
              <h2 className="mt-4 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Belajar seharusnya memberi ruang untuk tumbuh.
              </h2>
              <div className="glass-card mt-8 rounded-[22px] border border-white/90 bg-[#E4F4F8]/80 p-6 shadow-[0_16px_40px_-28px_rgba(12,56,70,0.28)] backdrop-blur-xl">
                <p className="font-editorial-serif text-xl leading-8 text-[#0C3846]">
                  &ldquo;Bertanya, mencoba, dan keliru adalah bagian dari
                  perjalanan menemukan kemampuan diri.&rdquo;
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={120} className="space-y-6 lg:col-span-8 lg:pt-1">
              <p className="text-base leading-8 text-[#526F78] sm:text-lg">
                Setiap anak tumbuh dengan rasa ingin tahu, cara berpikir, dan
                keberanian yang berbeda. Namun, ketika takut melakukan
                kesalahan, sebagian anak memilih diam dan menyimpan idenya
                sendiri. Padahal, bertanya, mencoba, dan keliru merupakan bagian
                alami dari proses belajar.
              </p>
              <p className="rounded-[22px] border border-white/90 bg-white/88 p-6 text-base leading-8 text-[#0C3846] shadow-[0_14px_36px_-28px_rgba(12,56,70,0.24)] backdrop-blur-xl sm:p-7 sm:text-lg">
                CARAKA lahir dari keyakinan bahwa setiap anak membutuhkan ruang
                untuk mencoba tanpa takut dibandingkan. Di dalamnya, siswa
                dapat menjawab pertanyaan, mengamati gambar, mengembangkan
                gagasan, dan menyampaikan pendapat. Setiap proses dihargai
                sebagai langkah kecil untuk mengenali kemampuan diri.
              </p>
              <p className="text-base leading-8 text-[#526F78] sm:text-lg">
                Melalui pengalaman belajar yang terarah, CARAKA ingin membantu
                anak memahami pengetahuan, menemukan ide dari pengamatan, serta
                menjelaskan alasan di balik pilihannya. Harapannya, setiap anak
                tumbuh menjadi pembelajar yang ingin tahu, percaya diri, dan
                berani bersuara.
              </p>
            </RevealOnScroll>
          </div>
        </section>

        {/* TIM: foto di bagian atas dan nama di bawah */}
        <section className="border-b border-[#DCEBF0] bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div className="container-caraka">
            <RevealOnScroll className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.15em] text-[#2A7387] uppercase">
                THE PEOPLE BEHIND CARAKA
              </p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Tiga nama, satu gagasan.
              </h2>
              <p className="mt-4 text-base leading-7 text-[#65828B]">
                CARAKA dikembangkan oleh tiga orang yang ingin menghadirkan
                ruang belajar kreatif bagi anak-anak.
              </p>
            </RevealOnScroll>

            <div className="mt-10 grid gap-5 sm:grid-cols-3 sm:gap-6">
              {teamMembers.map((member, index) => (
                <RevealOnScroll key={member.name} delayMs={index * 120}>
                  <article className="glass-card group overflow-hidden rounded-[24px] border border-white/90 bg-white/82 p-3 shadow-[0_18px_44px_-30px_rgba(12,56,70,0.3)] backdrop-blur-xl">
                    <div className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[18px] ${member.accent}`}>
                      <Image
                        src={member.image}
                        alt={`Foto ${member.name}, anggota pengembang CARAKA`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 420px"
                        className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3 pb-3 pt-5">
                      <h3 className="text-xl font-bold tracking-tight text-[#0C3846]">
                        {member.name}
                      </h3>
                      <span className="text-xs font-semibold tracking-[0.12em] text-[#65828B] uppercase">
                        CARAKA
                      </span>
                    </div>
                  </article>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ: detail informasi hanya tersedia pada halaman Tentang */}
        <section id="faq" className="bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-4">
              <p className="text-xs font-bold tracking-[0.15em] text-[#2A7387] uppercase">
                FAQ
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Hal yang sering ditanyakan.
              </h2>
            </RevealOnScroll>
            <div className="space-y-3 lg:col-span-8">
              {faqs.map((faq, index) => (
                <RevealOnScroll key={faq.question} delayMs={index * 80}>
                  <details className="group rounded-[18px] border border-white/90 bg-[#F7FBFC]/92 p-5 shadow-[0_12px_34px_-28px_rgba(12,56,70,0.28)] backdrop-blur-xl open:bg-white sm:p-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#0C3846] marker:hidden sm:text-base">
                      {faq.question}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E4F4F8] text-[#2A7387] transition-transform duration-[350ms] group-open:rotate-45">
                        <i className="bi bi-plus-lg" aria-hidden="true" />
                      </span>
                    </summary>
                    <p className="max-w-3xl pt-4 text-sm leading-7 text-[#65828B]">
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
