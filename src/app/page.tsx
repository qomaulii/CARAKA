import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealOnScroll from "@/components/RevealOnScroll";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth/server";
import { resolvePostLoginRedirect } from "@/lib/auth/roles";

export const instant = false; // PERUBAHAN: Route autentikasi dirender saat request, bukan diprerender.

export default async function HomePage() {

  // PERUBAHAN: sesi aktif langsung diarahkan ke ruang sesuai role, bukan halaman publik.
  const authContext = await getAuthenticatedContext();
  if (authContext) redirect(resolvePostLoginRedirect(authContext.role));

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FBFC] text-[#0C3846]">
      <SiteHeader />

      <main id="main-content" className="flex-1 overflow-x-clip">
        {/* HERO: pengenalan singkat CARAKA */}
        <section className="relative isolate overflow-hidden border-b border-[#DCEBF0] bg-[#F7FBFC]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-20 h-[440px] w-[440px] rounded-full bg-[#E4F4F8]/80 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-[38%] h-[240px] w-[240px] rounded-full bg-[#FFF3D9]/55 blur-3xl"
          />

          <div className="container-caraka relative grid min-h-[calc(100svh-74px)] items-center gap-7 py-12 lg:grid-cols-12 lg:gap-5 lg:py-14">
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
                Di CARAKA, kamu bisa mencari tahu hal baru, mencoba berbagai
                ide, dan menyampaikan pendapat dengan caramu sendiri.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/aktivitas"
                  className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#0C3846] px-7 text-sm font-semibold text-white transition duration-[350ms] hover:-translate-y-0.5 hover:bg-[#2A7387]"
                >
                  Mulai belajar
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
                <Link
                  href="/tentang"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#DCEBF0] bg-white/85 px-6 text-sm font-semibold text-[#0C3846] backdrop-blur-sm transition duration-[350ms] hover:-translate-y-0.5 hover:border-[#2A7387] hover:bg-white"
                >
                  Kenali CARAKA
                </Link>
              </div>

              <a
                href="#transisi-aktivitas"
                className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-[#65828B] transition-colors duration-[350ms] hover:text-[#0C3846]"
              >
                Yuk, lihat apa saja yang bisa kamu coba
                <i className="bi bi-arrow-down-short text-lg" aria-hidden="true" />
              </a>
            </div>

            <div className="hero-enter-delayed pointer-events-none relative flex items-end justify-end lg:col-span-6 lg:self-end">
              <div className="relative h-[320px] w-full sm:h-[420px] lg:h-[520px]">
                <Image
                  src="/images/caraka-children-hero.png"
                  alt="Sekelompok anak melangkah bersama dengan penuh semangat"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="origin-bottom-right scale-[1.45] object-contain object-right-bottom sm:scale-[1.4] lg:scale-[1.58]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* PENGANTAR: satu ajakan, tanpa mengulang cerita halaman Tentang */}
        <section
          id="transisi-aktivitas"
          className="border-b border-[#DCEBF0] bg-white py-14 sm:py-16 lg:py-20"
        >
          <div className="container-caraka grid gap-5 lg:grid-cols-12 lg:items-end">
            <RevealOnScroll className="lg:col-span-8">
              <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                RUANG UNTUK BERTUMBUH
              </p>
              <h2 className="mt-4 max-w-4xl text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-[44px]">
                Setiap anak punya{" "}
                <span className="font-editorial-serif font-normal text-[#2A7387]">
                  cara sendiri
                </span>{" "}
                untuk berkembang.
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={120} className="lg:col-span-4 lg:pb-1">
              <p className="text-base leading-7 text-[#65828B]">
                Pilih kegiatan yang menarik perhatianmu, lalu mulailah dari
                hal yang paling ingin kamu coba.
              </p>
            </RevealOnScroll>
          </div>
        </section>

        {/* PRATINJAU AKTIVITAS: Home hanya memperkenalkan, detail ada di /aktivitas */}
        <section className="relative overflow-hidden border-b border-[#DCEBF0] bg-[#E4F4F8]/45 py-14 sm:py-16 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-28 top-12 h-[360px] w-[360px] rounded-full bg-[#FFF3D9]/60 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-0 h-[360px] w-[360px] rounded-full bg-white/80 blur-3xl"
          />

          <div className="container-caraka relative grid gap-5 lg:grid-cols-12">
            {/* KNOWLEDGE */}
            <RevealOnScroll className="lg:col-span-7">
              <Link
                href="/aktivitas/knowledge"
                className="glass-card group grid h-full min-h-[300px] items-center gap-4 rounded-[24px] border border-white/90 bg-white/78 p-6 backdrop-blur-xl sm:grid-cols-[minmax(0,1fr)_190px] sm:p-8"
              >
                <div className="flex h-full flex-col">
                  <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                    01 · KNOWLEDGE
                  </p>
                  <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                    Pahami hal baru.
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-7 text-[#65828B] sm:text-base">
                    Asah pemahamanmu melalui pertanyaan dan tantangan yang
                    bertahap.
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold text-[#0C3846] transition-colors group-hover:text-[#2A7387]">
                    Mulai berpikir
                    <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex items-center justify-center rounded-2xl bg-[#E4F4F8]/65 p-2 sm:min-h-[190px]">
                  <Image
                    src="/images/knowledge.png"
                    alt="Ilustrasi otak dan lampu ide untuk aktivitas Knowledge"
                    width={220}
                    height={180}
                    className="h-[150px] w-full object-contain sm:h-[180px]"
                  />
                </div>
              </Link>
            </RevealOnScroll>

            {/* CREATIVITY */}
            <RevealOnScroll delayMs={120} className="lg:col-span-5">
              <Link
                href="/aktivitas/creativity"
                className="glass-card group grid h-full min-h-[300px] items-center gap-3 rounded-[24px] border border-[#F2DFB6]/90 bg-[#FFF3D9]/78 p-6 backdrop-blur-xl sm:grid-cols-[minmax(0,1fr)_150px] sm:p-8"
              >
                <div className="flex h-full flex-col">
                  <p className="text-xs font-bold tracking-[0.14em] text-[#94651B] uppercase">
                    02 · CREATIVITY
                  </p>
                  <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                    Temukan ide baru.
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#65828B] sm:text-base">
                    Amati gambar, kenali objek, dan kembangkan gagasanmu.
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold text-[#0C3846] transition-colors group-hover:text-[#2A7387]">
                    Mulai berkreasi
                    <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex items-center justify-center rounded-2xl bg-white/55 p-2 sm:min-h-[170px]">
                  <Image
                    src="/images/creativity.png"
                    alt="Ilustrasi palet dan kuas untuk aktivitas Creativity"
                    width={190}
                    height={170}
                    className="h-[140px] w-full object-contain sm:h-[170px]"
                  />
                </div>
              </Link>
            </RevealOnScroll>

            {/* SELF-EXPRESSION: CTA didekatkan ke deskripsi, tidak terdorong ke tepi */}
            <RevealOnScroll delayMs={220} className="lg:col-span-12">
              <Link
                href="/aktivitas/self-expression"
                className="glass-card group grid min-h-[250px] items-center gap-5 rounded-[24px] border border-white/90 bg-[#DCEBF0]/82 p-6 backdrop-blur-xl sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px]"
              >
                <div className="flex h-full flex-col items-start">
                  <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                    03 · SELF-EXPRESSION
                  </p>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">
                    Suaramu berarti.
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-[#526F78] sm:text-base">
                    Sampaikan pendapat dan jelaskan alasan di balik pilihanmu
                    melalui suara atau tulisan.
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#0C3846]">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3 py-1.5">
                        <i className="bi bi-mic text-[#2A7387]" aria-hidden="true" />
                        Suara
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3 py-1.5">
                        <i className="bi bi-pencil text-[#2A7387]" aria-hidden="true" />
                        Tulisan
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] transition-colors group-hover:text-[#2A7387]">
                      Mulai bercerita
                      <i className="bi bi-arrow-right transition-transform duration-[350ms] group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-center rounded-2xl bg-white/55 p-3 lg:min-h-[190px]">
                  <Image
                    src="/images/slef-expression.png"
                    alt="Ilustrasi gelembung percakapan untuk aktivitas Self-Expression"
                    width={260}
                    height={210}
                    className="h-[160px] w-full object-contain sm:h-[190px]"
                  />
                </div>
              </Link>
            </RevealOnScroll>
          </div>

          <div className="container-caraka relative mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#65828B]">
              Ingin mengenal setiap kegiatan lebih dekat?
            </p>
            <Link
              href="/aktivitas"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] transition-colors hover:text-[#2A7387]"
            >
              Lihat semua aktivitas
              <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* CTA PENUTUP TERANG; footer Deep Teal tetap menjadi satu-satunya bidang gelap */}
        <section className="relative overflow-hidden bg-[#F7FBFC] py-16 sm:py-20 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 top-1/2 h-[280px] w-[280px] -translate-y-1/2 rounded-full border border-[#DCEBF0]"
          />
          <div className="container-caraka relative">
            <RevealOnScroll className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end">
              <div className="max-w-3xl">
                <p className="text-xs font-bold tracking-[0.14em] text-[#2A7387] uppercase">
                  YOUR IDEAS MATTER
                </p>
                <h2 className="mt-4 text-3xl leading-[1.15] font-bold tracking-tight text-[#0C3846] sm:text-4xl lg:text-[46px]">
                  Jadikan imajinasimu awal dari{" "}
                  <span className="font-editorial-serif font-normal text-[#2A7387]">
                    sesuatu yang luar biasa.
                  </span>
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/aktivitas"
                  className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-[#0C3846] px-7 text-sm font-bold text-white transition duration-[350ms] hover:-translate-y-0.5 hover:bg-[#2A7387]"
                >
                  Mulai belajar
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
                <Link
                  href="/tentang"
                  className="inline-flex h-12 items-center rounded-xl border border-[#DCEBF0] bg-white/85 px-6 text-sm font-semibold text-[#0C3846] transition duration-[350ms] hover:-translate-y-0.5 hover:border-[#2A7387]"
                >
                  Tentang CARAKA
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
