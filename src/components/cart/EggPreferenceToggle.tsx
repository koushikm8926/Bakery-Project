"use client";

import React from "react";

interface EggPreferenceToggleProps {
  isEggless: boolean;
  onChange: (isEggless: boolean) => void;
  size?: "sm" | "xs";
}

// Veg / Non-Veg marks in the familiar food-label style: a square outline
// with a filled dot (green for veg, brown-red for non-veg).
function DietMark({ veg }: { veg: boolean }) {
  const color = veg ? "border-emerald-600" : "border-[#8B1E2D]";
  const dot = veg ? "bg-emerald-600" : "bg-[#8B1E2D]";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center w-3 h-3 border ${color} rounded-[2px] shrink-0`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
    </span>
  );
}

export function EggPreferenceToggle({ isEggless, onChange, size = "sm" }: EggPreferenceToggleProps) {
  const text = size === "xs" ? "text-[10px] px-2 py-1" : "text-[11px] px-2.5 py-1";

  const option = (veg: boolean, label: string) => {
    const active = isEggless === veg;
    const activeStyle = veg
      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
      : "bg-[#FBEDEE] text-[#8B1E2D] border-[#E8B9BF]";
    return (
      <button
        type="button"
        role="radio"
        aria-checked={active}
        onClick={() => !active && onChange(veg)}
        className={`flex items-center gap-1.5 ${text} font-semibold rounded-lg border transition-colors ${
          active ? activeStyle : "bg-white text-[#8C7A6B] border-[#EADBCE] hover:bg-[#FAF6EE]"
        }`}
      >
        <DietMark veg={veg} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div role="radiogroup" aria-label="Veg or non-veg" className="inline-flex items-center gap-1.5">
      {option(true, "Veg (Eggless)")}
      {option(false, "Non-Veg (With Egg)")}
    </div>
  );
}
