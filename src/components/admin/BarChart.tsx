"use client";

import React, { useState } from "react";
import { formatRand } from "@/lib/format";

/** "rand" formats as currency; any other string is used as a suffix (e.g. "orders"). */
export type Unit = "rand" | string;
const fmt = (v: number, unit?: Unit) => (unit === "rand" ? formatRand(v) : unit ? `${v} ${unit}` : String(v));

export type BarDatum = { label: string; value: number; sublabel?: string };

const BAR = "#8B1E2D"; // brand burgundy – single series, so one hue
const BAR_HOVER = "#6E1422";

/** Vertical bars over time (e.g. daily sales). Hover any column for its value. */
export function ColumnChart({
  data,
  unit,
  height = 220,
  ariaLabel,
}: {
  data: BarDatum[];
  unit?: Unit;
  height?: number;
  ariaLabel: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const format = (v: number) => fmt(v, unit);
  const max = Math.max(1, ...data.map((d) => d.value));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const W = 640;
  const H = height;
  const pad = { l: 44, r: 8, t: 12, b: 26 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const slot = plotW / Math.max(1, data.length);
  const barW = Math.max(3, Math.min(28, slot - 2)); // ≥2px gap between bars
  const labelEvery = Math.ceil(data.length / 8);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        {ticks.map((t) => {
          const y = pad.t + plotH - (t / top) * plotH;
          return (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#F0E5D8" strokeWidth={1} />
              <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize={11} fill="#8C7A6B">
                {compact(t)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / top) * plotH;
          const x = pad.l + i * slot + (slot - barW) / 2;
          const y = pad.t + plotH - h;
          return (
            <g key={i}>
              {/* Rounded top, square baseline */}
              {h > 0 && (
                <path
                  d={roundedTop(x, y, barW, h, Math.min(4, barW / 2, h))}
                  fill={hover === i ? BAR_HOVER : BAR}
                />
              )}
              {/* Hit target taller and wider than the bar */}
              <rect
                x={pad.l + i * slot}
                y={pad.t}
                width={slot}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${d.label}: ${format(d.value)}`}
              />
              {i % labelEvery === 0 && (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="#8C7A6B">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + plotH} y2={pad.t + plotH} stroke="#D9CBBE" />
      </svg>
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-[#2B170B] px-2.5 py-1.5 text-xs text-white shadow-lg whitespace-nowrap"
          style={{
            left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%`,
            top: `${((pad.t + plotH - (data[hover].value / top) * plotH) / H) * 100}%`,
          }}
        >
          <span className="font-semibold">{format(data[hover].value)}</span>
          <span className="text-white/70"> · {data[hover].sublabel ?? data[hover].label}</span>
        </div>
      )}
    </div>
  );
}

/** Horizontal ranked bars with direct value labels (e.g. top products). */
export function RankBars({ data, unit }: { data: BarDatum[]; unit?: Unit }) {
  const format = (v: number) => fmt(v, unit);
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="text-sm text-[#8C7A6B]">No data yet.</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${format(d.value)}`}>
          <div className="flex items-baseline justify-between gap-3 text-xs mb-1">
            <span className="text-[#2B170B] font-medium truncate">{d.label}</span>
            <span className="text-[#5C4535] tabular-nums shrink-0">{format(d.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-[#F5EDE3] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#8B1E2D] group-hover:bg-[#6E1422] transition-colors"
              style={{ width: `${Math.max(2, (d.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

function niceTicks(max: number): number[] {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

const compact = (n: number) =>
  n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n);
