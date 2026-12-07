import Image from "next/image";
import Link from "next/link";
import { siteContacts } from "@/data/siteContacts";

export default function SiteFooter() {
  return (
    <footer className="w-full border-t border-white/10 bg-[#0C3846] text-[#F7FBFC]">
      <div className="container-caraka">
        <div className="flex min-h-[104px] flex-col justify-between gap-6 border-b border-white/15 py-7 md:flex-row md:items-center">
          <Link
            href="/"
            aria-label="CARAKA, kembali ke beranda"
            className="flex w-fit items-center gap-4"
          >
            <Image
              src="/images/caraka-logo-footer-white.png"
              alt="CARAKA"
              width={170}
              height={68}
              className="h-auto w-[112px] object-contain sm:w-[126px]"
            />
            <span className="border-l border-white/20 pl-4 text-xs text-[#C3D9DF] sm:text-sm">
              Ruang Belajar Kreatif
            </span>
          </Link>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium"
          >
            <Link
              href="/tentang#faq"
              className="text-[#D9EAEE] transition-colors duration-200 hover:text-[#FFF3D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFF3D9]"
            >
              FAQ
            </Link>
            <Link
              href="/tentang"
              className="text-[#D9EAEE] transition-colors duration-200 hover:text-[#FFF3D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFF3D9]"
            >
              Tentang Kami
            </Link>
            <Link
              href="/aktivitas"
              className="text-[#D9EAEE] transition-colors duration-200 hover:text-[#FFF3D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFF3D9]"
            >
              Aktivitas
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-4 py-5 text-xs md:flex-row md:items-center md:justify-between">
          <p className="text-[#AFC9D0]">
            © 2026 CARAKA · Ruang Belajar Kreatif.
          </p>

          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-3"
            aria-label="Informasi kontak CARAKA"
          >
            {siteContacts.map((item) => {
              const content = (
                <>
                  <i className={`bi ${item.icon} text-[#E4F4F8]`} aria-hidden="true" />
                  <span className="sr-only">{item.label}: </span>
                  {item.value}
                </>
              );

              return item.href ? (
                <a
                  key={item.label}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-[#C3D9DF] transition-colors duration-200 hover:text-[#FFF3D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFF3D9]"
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${item.label}: ${item.value}`}
                >
                  {content}
                </a>
              ) : (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-[#C3D9DF]"
                  title={item.label}
                >
                  {content}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
