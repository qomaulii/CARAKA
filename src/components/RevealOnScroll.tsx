"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Konten tetap terlihat secara default jika motion dikurangi atau observer tidak tersedia.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    let observer: IntersectionObserver | null = null;

    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
      );

      // Efek tersembunyi hanya diaktifkan setelah observer berhasil dibuat.
      element.classList.add("reveal-enhanced");
      observer.observe(element);
    } catch {
      // Jika inisialisasi gagal, pastikan elemen kembali terlihat.
      element.classList.remove("reveal-enhanced");
      element.classList.add("is-visible");
    }

    return () => observer?.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-base ${className}`}
    >
      {children}
    </div>
  );
}
