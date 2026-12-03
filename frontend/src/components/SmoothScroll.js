"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function SmoothScroll({ children }) {
  const pathname = usePathname() || "";

  useEffect(() => {
    if (pathname.startsWith("/admin") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let lenis;
    let removeTicker;
    let cancelled = false;

    import("lenis").then(async ({ default: Lenis }) => {
      if (cancelled) return;

      const { gsap, ScrollTrigger } = await import("@/lib/gsap");
      if (cancelled) return;

      lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      const updateScrollTrigger = () => ScrollTrigger.update();
      const updateLenis = (time) => lenis.raf(time * 1000);

      lenis.on("scroll", updateScrollTrigger);
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(updateLenis);

      removeTicker = () => {
        gsap.ticker.remove(updateLenis);
        lenis.off("scroll", updateScrollTrigger);
        lenis.destroy();
      };
    });

    return () => {
      cancelled = true;
      removeTicker?.();
    };
  }, [pathname]);

  return children;
}