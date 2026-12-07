import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealOnScroll from "@/components/RevealOnScroll";

const teamMembers = [
  { name: "Liya", initial: "L", accent: "bg-[#E4F4F8] text-[#0C3846]" },
  { name: "Annis", initial: "A", accent: "bg-[#FFF3D9] text-[#0C3846]" },
  { name: "Inaz", initial: "I", accent: "bg-[#E4F4F8] text-[#2A7387]" },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC] text-[#0C3846]">
      <SiteHeader />

      <main id="main-content" className="flex-1 overflow-x-clip">
        {/* 1. HERO */}
        <section className="relative overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC]">
          {/* Soft ambient shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#E4F4F8]/80 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/3 h-[260px] w-[260px] rounded-full bg-[#FFF3D9]/60 blur-3xl"
          />

          <div className="container-caraka relative grid min-h-[calc(100svh-74px)] items-center gap-8 py-12 lg:grid-cols-12 lg:gap-6 lg:py-16">
            {/* Teks di Kiri */}
            <div className="hero-enter relative z-10 lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                RUANG BELAJAR KREATIF UNTUK ANAK
              </p>

              <h1 className="mt-5 text-4xl leading-[1.1] font-bold tracking-tight text-[#0C3846] sm:text-5xl lg:text-[56px]">
                Kenali dirimu. Temukan{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  cahaya terbaikmu.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[#65828B] sm:text-lg sm:leading-8">
                Di CARAKA, kamu bisa mencari tahu hal baru, mencoba berbagai ide,
                dan menyampaikan pendapat dengan caramu sendiri.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/aktivitas"
                  className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#0C3846] px-7 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#2A7387]"
                >
                  Mulai belajar
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>

                <Link
                  href="/tentang"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#DCEBF0] bg-white/85 px-6 text-sm font-semibold text-[#0C3846] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#2A7387] hover:bg-white"
                >
                  Kenali CARAKA
                </Link>
              </div>

              <div className="mt-10">
                <a
                  href="#transisi-aktivitas"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#65828B] transition hover:text-[#0C3846]"
                >
                  Yuk, lihat apa saja yang bisa kamu coba ↓
                </a>
              </div>
            </div>

            {/* Ilustrasi Anak-anak di Kanan (menyatu dengan latar, tanpa kartu) */}
            <div className="hero-enter-delayed pointer-events-none relative flex items-end justify-end lg:col-span-6 lg:self-end">
              <div className="relative h-[320px] w-full sm:h-[420px] lg:h-[520px]">
                <Image
                  src="/images/caraka-children-hero.webp"
                  alt="Empat siswa sekolah dasar melangkah penuh semangat menuju ruang belajar CARAKA"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="origin-bottom-right scale-[1.55] object-contain object-right-bottom sm:scale-[1.45] lg:scale-[1.65]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. TRANSISI AKTIVITAS */}
        <section
          id="transisi-aktivitas"
          className="border-b border-[#DCEBF0] bg-white py-16 sm:py-20 lg:py-24"
        >
          <div className="container-caraka">
            <RevealOnScroll durationMs={650} className="max-w-4xl">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                RUANG UNTUK BERTUMBUH
              </p>
              <h2 className="mt-4 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-[44px]">
                Setiap anak punya{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  cara sendiri
                </span>{" "}
                untuk berkembang.
              </h2>
            </RevealOnScroll>
          </div>
        </section>

        {/* 3. TIGA AKTIVITAS (Glassmorphism terkontrol & komposisi bervariasi) */}
        <section className="relative overflow-hidden border-b border-[#DCEBF0] bg-[#E4F4F8]/55 py-16 sm:py-20 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-10 h-[320px] w-[320px] rounded-full bg-[#FFF3D9]/70 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-[360px] w-[360px] rounded-full bg-[#FFFFFF]/80 blur-3xl"
          />

          <div className="container-caraka relative grid gap-6 lg:grid-cols-12">
            {/* KNOWLEDGE — ilustrasi otak/pengetahuan dari Canva */}
            <RevealOnScroll delayMs={0} className="lg:col-span-7">
              <Link
                href="/aktivitas/knowledge"
                className="glass-card group flex h-full flex-col justify-between rounded-2xl border border-white/80 bg-white/80 p-7 sm:p-9"
              >
                <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_210px]">
                  <div>
                    <span className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                      01 · KNOWLEDGE
                    </span>
                    <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                      Pahami hal baru.
                    </h3>
                    <p className="mt-3 max-w-lg text-base leading-7 text-[#65828B]">
                      Asah pemahamanmu melalui pertanyaan dan tantangan bertahap.
                    </p>
                  </div>
                  <div className="activity-art activity-art-knowledge relative mx-auto aspect-[4/3] w-full max-w-[210px]">
                    <Image
                      src="/images/knowledge.png"
                      alt="Ilustrasi pengetahuan dan proses berpikir"
                      fill
                      sizes="(max-width: 640px) 70vw, 210px"
                      className="object-contain transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCEBF0] pt-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#65828B]">
                    <span className="rounded-md bg-[#E4F4F8] px-2.5 py-1 text-[#0C3846]">
                      Kuis Adaptif
                    </span>
                    <span className="rounded-md bg-[#F7FBFC] px-2.5 py-1 text-[#65828B]">
                      Kelas 3–6 SD
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] group-hover:text-[#2A7387]">
                    Buka Knowledge
                    <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </RevealOnScroll>

            {/* CREATIVITY — ilustrasi kreativitas dari Canva */}
            <RevealOnScroll delayMs={140} className="lg:col-span-5">
              <Link
                href="/aktivitas/creativity"
                className="glass-card group flex h-full flex-col justify-between rounded-2xl border border-[#F2DFB6] bg-[#FFF3D9]/85 p-7 sm:p-9"
              >
                <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_170px] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_170px]">
                  <div>
                    <span className="text-xs font-bold tracking-[0.14em] text-[#0C3846] uppercase">
                      02 · CREATIVITY
                    </span>
                    <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                      Temukan ide baru.
                    </h3>
                    <p className="mt-3 text-base leading-7 text-[#526F78]">
                      Amati gambar, kenali objek, dan kembangkan gagasanmu.
                    </p>
                  </div>
                  <div className="activity-art activity-art-creativity relative mx-auto aspect-[4/3] w-full max-w-[190px]">
                    <Image
                      src="/images/creativity.png"
                      alt="Ilustrasi alat dan kegiatan berkreasi"
                      fill
                      sizes="(max-width: 640px) 70vw, 190px"
                      className="object-contain transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#E8D6AE] pt-5">
                  <span className="text-xs font-semibold text-[#0C3846]">
                    Stimulus Visual
                  </span>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] group-hover:text-[#2A7387]">
                    Buka Creativity
                    <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </RevealOnScroll>

            {/* SELF-EXPRESSION — ilustrasi komunikasi dari Canva */}
            <RevealOnScroll delayMs={280} className="lg:col-span-12">
              <Link
                href="/aktivitas/self-expression"
                className="glass-card group grid items-center gap-6 rounded-2xl border border-white/85 bg-[#E4F4F8]/85 p-7 sm:p-9 lg:grid-cols-[minmax(0,1fr)_250px]"
              >
                <div>
                  <span className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                    03 · SELF-EXPRESSION
                  </span>
                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                    Suaramu berarti.
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-base leading-7 text-[#526F78]">
                    Sampaikan pendapat dan jelaskan alasan di balik pilihanmu melalui suara atau tulisan.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-medium text-[#0C3846]">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5">
                      <i className="bi bi-mic text-[#2A7387]" aria-hidden="true" />
                      Suara
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5">
                      <i className="bi bi-pencil text-[#2A7387]" aria-hidden="true" />
                      Tulisan
                    </span>
                    <span className="ml-auto inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] group-hover:text-[#2A7387]">
                      Buka Self-Expression
                      <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="activity-art activity-art-expression relative mx-auto aspect-[4/3] w-full max-w-[240px]">
                  <Image
                    src="/images/slef-expression.png"
                    alt="Ilustrasi anak menyampaikan ide dan pendapat"
                    fill
                    sizes="(max-width: 1024px) 70vw, 240px"
                    className="object-contain transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </div>
              </Link>
            </RevealOnScroll>
          </div>
        </section>

        {/* 4. PENGENALAN FITUR (Layout editorial bervariasi) */}
        <section className="border-b border-[#DCEBF0] bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div className="container-caraka">
            <RevealOnScroll durationMs={650} className="max-w-3xl">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                LEBIH DARI SEKADAR BELAJAR
              </p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Temukan pengalaman belajar yang berbeda.
              </h2>
            </RevealOnScroll>

            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              {/* Fitur 1: Tantangan bertahap */}
              <RevealOnScroll delayMs={0} className="lg:col-span-7">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-[#DCEBF0] bg-white p-7 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DCEBF0] pb-4">
                    <h3 className="text-xl font-bold text-[#0C3846] sm:text-2xl">
                      Tantangan bertahap
                    </h3>
                    <span className="text-xs font-bold text-[#2A7387] tabular-nums">
                      01
                    </span>
                  </div>
                  <p className="mt-5 text-base leading-7 text-[#65828B]">
                    Tingkat tantangan mengikuti perkembangan hasil aktivitas siswa.
                  </p>
                </article>
              </RevealOnScroll>

              {/* Fitur 2: Eksplorasi visual */}
              <RevealOnScroll delayMs={140} className="lg:col-span-5">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-[#DCEBF0] bg-[#E4F4F8]/65 p-7 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#C8E1EA] pb-4">
                    <h3 className="text-xl font-bold text-[#0C3846] sm:text-2xl">
                      Eksplorasi visual
                    </h3>
                    <span className="text-xs font-bold text-[#2A7387] tabular-nums">
                      02
                    </span>
                  </div>
                  <p className="mt-5 text-base leading-7 text-[#0C3846]/80">
                    Amati gambar, kenali objek, dan kembangkan ide.
                  </p>
                </article>
              </RevealOnScroll>

              {/* Fitur 3: Suara dan tulisan */}
              <RevealOnScroll delayMs={280} className="lg:col-span-5">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-[#F0DFB8] bg-[#FFF3D9]/65 p-7 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#E8D5AA] pb-4">
                    <h3 className="text-xl font-bold text-[#0C3846] sm:text-2xl">
                      Suara dan tulisan
                    </h3>
                    <span className="text-xs font-bold text-[#0C3846] tabular-nums">
                      03
                    </span>
                  </div>
                  <p className="mt-5 text-base leading-7 text-[#0C3846]/80">
                    Sampaikan pikiran melalui respons lisan atau tertulis.
                  </p>
                </article>
              </RevealOnScroll>

              {/* Fitur 4: Saran pembelajaran */}
              <RevealOnScroll delayMs={420} className="lg:col-span-7">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-[#DCEBF0] bg-white p-7 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#DCEBF0] pb-4">
                    <h3 className="text-xl font-bold text-[#0C3846] sm:text-2xl">
                      Saran pembelajaran
                    </h3>
                    <span className="text-xs font-bold text-[#2A7387] tabular-nums">
                      04
                    </span>
                  </div>
                  <p className="mt-5 text-base leading-7 text-[#65828B]">
                    Temukan hal yang dapat dilatih melalui aktivitas berikutnya.
                  </p>
                </article>
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* 5. TENTANG CARAKA (Komposisi asimetris, bukan satu kartu besar) */}
        <section className="border-b border-[#DCEBF0] bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-caraka grid gap-10 lg:grid-cols-12 lg:gap-12">
            <RevealOnScroll durationMs={650} className="lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                OUR STORY
              </p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Sebuah ruang untuk{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  berani mencoba.
                </span>
              </h2>

              <div className="mt-8 rounded-2xl border border-[#DCEBF0] bg-[#F7FBFC] p-6">
                <p className="font-editorial-serif text-lg leading-7 text-[#0C3846]">
                  &ldquo;Setiap anak membutuhkan ruang untuk bertanya,
                  bereksplorasi, dan mengungkapkan pikirannya.&rdquo;
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={140} className="space-y-6 lg:col-span-7 lg:pt-6">
              <p className="text-base leading-8 text-[#65828B] sm:text-lg">
                Setiap anak tumbuh dengan rasa ingin tahu, cara berpikir, dan
                keberanian yang berbeda. Namun, ketika takut melakukan kesalahan,
                sebagian anak memilih diam dan menyimpan idenya sendiri. Padahal,
                bertanya, mencoba, dan keliru merupakan bagian alami dari proses
                belajar.
              </p>

              <p className="border-l-2 border-[#2A7387] pl-5 text-base leading-8 font-medium text-[#0C3846] sm:text-lg">
                CARAKA lahir dari keyakinan bahwa setiap anak membutuhkan ruang
                untuk mencoba tanpa takut dibandingkan. Di dalamnya, siswa dapat
                menjawab pertanyaan, mengamati gambar, mengembangkan gagasan, dan
                menyampaikan pendapat. Setiap proses dihargai sebagai langkah
                kecil untuk mengenali kemampuan diri.
              </p>

              <p className="text-base leading-8 text-[#65828B] sm:text-lg">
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

        {/* 6. TIM PENGEMBANG */}
        <section className="border-b border-[#DCEBF0] bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div className="container-caraka">
            <RevealOnScroll durationMs={650} className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                THE PEOPLE BEHIND CARAKA
              </p>
              <h2 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl">
                Tiga nama, satu gagasan.
              </h2>
            </RevealOnScroll>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {teamMembers.map((member, index) => (
                <RevealOnScroll key={member.name} delayMs={index * 140}>
                  <div className="flex items-center gap-5 rounded-2xl border border-[#DCEBF0] bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#2A7387]">
                    <div
                      aria-hidden="true"
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${member.accent}`}
                    >
                      {member.initial}
                    </div>
                    <p className="text-xl font-bold tracking-tight text-[#0C3846]">
                      {member.name}
                    </p>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PENUTUP — terang agar footer menjadi satu-satunya area gelap */}
        <section className="section-motion relative overflow-hidden border-t border-[#DCEBF0] bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-[8%] h-[300px] w-[300px] rounded-full bg-[#E4F4F8]/80 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-[12%] h-[260px] w-[260px] rounded-full bg-[#FFF3D9]/75 blur-3xl" />
          <div className="container-caraka relative">
            <RevealOnScroll durationMs={650} className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <p className="mb-4 text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                  YOUR IDEAS MATTER
                </p>
                <h2 className="text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-[46px]">
                  Jadikan imajinasimu awal dari{" "}
                  <span className="font-editorial-serif font-normal text-[#2A7387]">
                    sesuatu yang luar biasa.
                  </span>
                </h2>
              </div>

              <Link
                href="/aktivitas"
                className="inline-flex h-12 shrink-0 items-center gap-2.5 rounded-xl bg-[#0C3846] px-7 text-sm font-bold text-white transition duration-[350ms] hover:-translate-y-0.5 hover:bg-[#2A7387]"
              >
                Mulai belajar
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </RevealOnScroll>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
