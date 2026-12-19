"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Lenis smooth scrolling for mouse wheels and trackpads on the storefront,
 * driven by GSAP's ticker so ScrollTrigger and Lenis always read the same
 * scroll position. Touch scrolling stays native, and Lenis is skipped
 * entirely when the visitor prefers reduced motion. Unmounts (and restores
 * native scrolling) when leaving the shop, e.g. for the admin portal.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: false,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      // Offset in-page anchor jumps (#story) below the sticky header.
      anchors: { offset: -120 },
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);

  return null;
}
