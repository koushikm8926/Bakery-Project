"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, EASE_OUT, EASE_TEXT } from "@/lib/gsap";

/**
 * Home page choreography. Markup opts in with data attributes:
 *
 *   data-hero="…"            hero entrance pieces (hidden pre-paint via CSS)
 *   data-reveal="heading"    section heading: wheat icons + masked title lines + subtitle
 *   data-reveal="stagger"    grid: children rise in as they enter the viewport
 *   data-reveal="children"   block: direct children cascade in once
 *   data-reveal="stage"      dark/feature panel that settles from a slight scale as you scroll
 *   data-parallax            image that drifts within its (overflow-hidden) frame
 *
 * Only transforms and opacity are animated. Everything is skipped under
 * prefers-reduced-motion, where content is simply shown.
 */
export function useHomeMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          const rise = desktop ? 48 : 28;

          /* ---------------------------------------------------------- */
          /* 1. Hero entrance – runs once fonts are ready so the title   */
          /*    splits on its final line breaks.                         */
          /* ---------------------------------------------------------- */
          const playHero = ctx.add(() => {
            const title = q('[data-hero="title"]')[0];
            if (!title) return;

            const split = SplitText.create(title, {
              type: "lines,words",
              mask: "lines",
              linesClass: "split-line",
            });
            split.masks.forEach((m) => m.classList.add("split-line-mask"));

            gsap.set(q("[data-hero]"), { visibility: "visible" });

            const tl = gsap.timeline({ defaults: { ease: EASE_OUT, duration: 1.2 } });

            tl.from(q('[data-hero="backdrop"]'), { scale: 1.18, autoAlpha: 0, duration: 2.6, ease: "power2.out" }, 0)
              .from(q('[data-hero="glow"]'), { autoAlpha: 0, scale: 0.7, duration: 2.2, ease: "power2.out" }, 0.1)
              // Showcase card: clip-path curtain opens while the photo settles from a slow push-in
              .fromTo(
                q('[data-hero="visual"]'),
                { clipPath: "inset(14% 14% 14% 14% round 24px)" },
                { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.6, clearProps: "clipPath" },
                0.15
              )
              .from(q('[data-hero="visual"] img'), { scale: 1.3, duration: 2.2 }, 0.15)
              .from(q('[data-hero="ring"]'), { autoAlpha: 0, scale: 0.9, duration: 1.6, stagger: 0.12 }, 0.4)
              .from(q('[data-hero="eyebrow"]'), { y: 16, autoAlpha: 0, duration: 0.9 }, 0.25)
              .from(split.words, { yPercent: 110, duration: 1.15, ease: EASE_TEXT, stagger: 0.055 }, 0.35)
              .from(q('[data-hero="flourish"] > :not(svg)'), { scaleX: 0, duration: 1, ease: "power3.inOut" }, 0.85)
              .from(q('[data-hero="flourish"] svg'), { scale: 0, rotate: -25, duration: 0.8, ease: "back.out(2.4)" }, 1.05)
              .from(q('[data-hero="copy"]'), { y: 20, autoAlpha: 0, duration: 1 }, 0.95)
              .from(q('[data-hero="ctas"] > *'), { y: 22, autoAlpha: 0, duration: 1, stagger: 0.09, clearProps: "transform" }, 1.05)
              .from(q('[data-hero="trust"] > *'), { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 1.25)
              .from(q('[data-hero="badge-top"]'), { y: -14, autoAlpha: 0, duration: 1 }, 1.0)
              .from(q('[data-hero="badge-bottom"]'), { y: 28, autoAlpha: 0, duration: 1.1 }, 1.1);

            return () => split.revert();
          });

          let cleanupHero: (() => void) | undefined;
          let cancelled = false;
          const fontsReady = document.fonts?.ready ?? Promise.resolve();
          // Never hold the hero hostage to a slow font: start after 600ms at the latest.
          Promise.race([fontsReady, new Promise((r) => setTimeout(r, 600))]).then(() => {
            if (!cancelled) cleanupHero = playHero?.() as (() => void) | undefined;
          });

          /* Hero scroll-out: the showcase drifts up and the backdrop sinks,
             giving the fold a sense of depth as the page takes over. */
          if (desktop) {
            const heroTrigger = { trigger: q("[data-hero-section]")[0], start: "top top", end: "bottom top", scrub: true };
            gsap.to(q("[data-hero-parallax]"), { yPercent: -10, ease: "none", scrollTrigger: heroTrigger });
            gsap.to(q('[data-hero="backdrop"]'), { yPercent: 14, ease: "none", scrollTrigger: heroTrigger });
          }

          /* ---------------------------------------------------------- */
          /* 2. Section headings                                         */
          /* ---------------------------------------------------------- */
          const headingSplits: SplitText[] = [];
          q('[data-reveal="heading"]').forEach((block) => {
            const h2 = block.querySelector("h2");
            const sub = block.querySelector("p");
            const wheat = block.querySelectorAll("svg");
            const tl = gsap.timeline({
              defaults: { ease: EASE_OUT },
              scrollTrigger: { trigger: block, start: "top 85%", once: true },
            });
            if (h2) {
              const split = SplitText.create(h2, { type: "lines", mask: "lines" });
              split.masks.forEach((m) => m.classList.add("split-line-mask"));
              headingSplits.push(split);
              tl.from(split.lines, { yPercent: 105, duration: 1.1, ease: EASE_TEXT, stagger: 0.08 }, 0);
            }
            if (wheat.length) {
              tl.from(wheat, { autoAlpha: 0, scale: 0.4, rotate: (i) => (i ? 40 : -40), duration: 1, ease: "back.out(2)" }, 0.15);
            }
            if (sub) tl.from(sub, { y: 12, autoAlpha: 0, duration: 0.9 }, 0.3);
          });

          /* ---------------------------------------------------------- */
          /* 3. Grids – batched so items reveal in rows as they arrive   */
          /* ---------------------------------------------------------- */
          const gridItems = q('[data-reveal="stagger"] > *');
          if (gridItems.length) {
            gsap.set(gridItems, { autoAlpha: 0, y: rise });
            ScrollTrigger.batch(gridItems, {
              start: "top 92%",
              once: true,
              onEnter: (batch) =>
                gsap.to(batch, {
                  autoAlpha: 1,
                  y: 0,
                  duration: 1.1,
                  ease: EASE_OUT,
                  stagger: 0.08,
                  overwrite: true,
                  // Hand transforms back to CSS so hover lifts keep working
                  clearProps: "transform",
                }),
            });
          }

          /* ---------------------------------------------------------- */
          /* 4. Content blocks that cascade in                           */
          /* ---------------------------------------------------------- */
          q('[data-reveal="children"]').forEach((block) => {
            gsap.from(block.children, {
              y: rise * 0.6,
              autoAlpha: 0,
              duration: 1.1,
              ease: EASE_OUT,
              stagger: 0.09,
              clearProps: "transform",
              scrollTrigger: { trigger: block, start: "top 82%", once: true },
            });
          });

          /* ---------------------------------------------------------- */
          /* 5. Feature panels settle into place (section transition)    */
          /* ---------------------------------------------------------- */
          q('[data-reveal="stage"]').forEach((panel) => {
            gsap.fromTo(
              panel,
              { scale: desktop ? 0.93 : 0.97, y: rise },
              {
                scale: 1,
                y: 0,
                ease: "none",
                scrollTrigger: { trigger: panel, start: "top bottom", end: "top 55%", scrub: 0.6 },
              }
            );
          });

          /* ---------------------------------------------------------- */
          /* 6. Image parallax inside fixed frames                       */
          /* ---------------------------------------------------------- */
          q("[data-parallax]").forEach((img) => {
            const amount = Number(img.getAttribute("data-parallax")) || 8;
            gsap.fromTo(
              img,
              { yPercent: -amount, scale: 1.18 },
              {
                yPercent: amount,
                scale: 1.18,
                ease: "none",
                scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
              }
            );
          });

          return () => {
            cancelled = true;
            cleanupHero?.();
            headingSplits.forEach((s) => s.revert());
          };
        }
      );

      return () => mm.revert();
    },
    { scope: root }
  );
}
