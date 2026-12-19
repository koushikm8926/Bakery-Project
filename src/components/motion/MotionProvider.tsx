"use client";

import React from "react";
import { MotionConfig } from "motion/react";

/** Motion (motion/react) honours the OS reduced-motion setting everywhere. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
