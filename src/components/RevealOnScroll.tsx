"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealOnScrollProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
};

export default function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  durationMs = 800,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Keep content visible when motion is reduced or IntersectionObserver is unavailable.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    try {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
      );

      observer.observe(element);
      // Only hide content after the observer has been attached successfully.
      element.classList.add("reveal-armed");

      return () => observer.disconnect();
    } catch {
      // Fallback: content remains visible if observer setup fails.
      element.classList.remove("reveal-armed");
    }
  }, []);

  const motionStyle = {
    "--reveal-delay": `${delayMs}ms`,
    "--reveal-duration": `${durationMs}ms`,
  } as CSSProperties;

  return (
    <div ref={ref} style={motionStyle} className={`reveal-base ${className}`}>
      {children}
    </div>
  );
}
