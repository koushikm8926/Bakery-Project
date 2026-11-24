"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Site-wide motion setup:
 *  - Lenis smooth scrolling for mouse wheels and trackpads, driven by GSAP's
 *    ticker so ScrollTrigger and Lenis always read the same scroll position.
 *    Touch scrolling stays native, and Lenis is skipped entirely when the
 *    visitor prefers reduced motion.
 *  - Motion (motion/react) honours the OS reduced-motion setting everywhere.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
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

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
