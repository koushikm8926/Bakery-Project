"use client";

// Single place where GSAP plugins are registered. Import gsap and its plugins
// from here so they are always registered before use.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

// House easing: long, soft deceleration for entrances.
export const EASE_OUT = "expo.out";
export const EASE_TEXT = "power4.out";

export { gsap, ScrollTrigger, SplitText, useGSAP };
