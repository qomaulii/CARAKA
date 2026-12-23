import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[#184B5C] bg-[#0C3846] text-white">
      <div className="container-caraka py-7 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/images/caraka-logo-footer-white.png"
              alt="CARAKA"
              width={150}
              height={58}
              className="h-auto w-[112px] object-contain sm:w-[128px]"
            />
            <span className="hidden h-9 w-px bg-white/20 sm:block" aria-hidden="true" />
            <span className="text-xs text-[#B9D0D7]">
              Ruang Belajar Kreatif
            </span>
          </div>

          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#D9EAEE]"
          >
            <Link href="/tentang#faq" className="transition-colors duration-[350ms] hover:text-white">
              FAQ
            </Link>
            <Link href="/tentang" className="transition-colors duration-[350ms] hover:text-white">
              Tentang Kami
            </Link>
            <Link href="/aktivitas" className="transition-colors duration-[350ms] hover:text-white">
              Aktivitas
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-white/15 pt-5 text-xs text-[#AFC9D0] lg:flex-row lg:items-center lg:justify-between">
          <p>© 2026 CARAKA · Ruang Belajar Kreatif.</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="inline-flex items-center gap-2">
              <i className="bi bi-instagram text-sm" aria-hidden="true" />
              @caraka
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="bi bi-twitter-x text-sm" aria-hidden="true" />
              @caraka
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="bi bi-envelope text-sm" aria-hidden="true" />
              Email CARAKA
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="bi bi-whatsapp text-sm" aria-hidden="true" />
              WhatsApp CARAKA
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
