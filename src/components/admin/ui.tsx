import React from "react";
import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { humanize } from "@/lib/format";

// Shared, server-safe building blocks for the admin portal.

export const inputCls =
  "w-full px-3 py-2 text-sm rounded-xl bg-white border border-[#E8DCCF] text-[#2B170B] placeholder-[#A8978A] focus:outline-none focus:ring-2 focus:ring-[#D97706]/30 focus:border-[#D97706] disabled:bg-[#FAF6EE]";
export const labelCls = "text-xs font-semibold text-[#5C4535]";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#3A1407] hover:bg-[#250D04] text-white text-sm font-semibold px-4 py-2 transition-colors disabled:opacity-50";
export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCF] bg-white hover:bg-[#FAF6EE] text-[#3A1407] text-sm font-semibold px-4 py-2 transition-colors disabled:opacity-50";
export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] hover:bg-[#6E1422] text-white text-sm font-semibold px-4 py-2 transition-colors disabled:opacity-50";

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div className="space-y-1 min-w-0">
        {back && (
          <Link href={back.href} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C7A6B] hover:text-[#8B1E2D]">
            <ArrowLeft className="w-3.5 h-3.5" />
            {back.label}
          </Link>
        )}
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B170B] truncate">{title}</h1>
        {description && <p className="text-sm text-[#8C7A6B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function Card({
  title,
  action,
  children,
  className = "",
  padded = true,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={`bg-white rounded-2xl border border-[#F0E5D8] shadow-[0_1px_2px_rgba(58,20,7,0.04)] ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-[#F5EDE3]">
          <h2 className="font-serif text-base font-bold text-[#2B170B]">{title}</h2>
          {action}
        </div>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "amber",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "amber" | "burgundy" | "green" | "brown";
}) {
  const tones = {
    amber: "bg-[#FFF6E5] text-[#B45309]",
    burgundy: "bg-[#FBEDEE] text-[#8B1E2D]",
    green: "bg-emerald-50 text-emerald-700",
    brown: "bg-[#F3ECE4] text-[#3A1407]",
  };
  return (
    <div className="bg-white rounded-2xl border border-[#F0E5D8] p-4 sm:p-5 flex items-start justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-semibold text-[#8C7A6B]">{label}</p>
        <p className="text-2xl font-bold text-[#2B170B] tabular-nums truncate">{value}</p>
        {hint && <p className="text-[11px] text-[#8C7A6B]">{hint}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

const STATUS_TONE: Record<string, string> = {
  // orders
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  preparing: "bg-violet-50 text-violet-800 border-violet-200",
  out_for_delivery: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-stone-100 text-stone-600 border-stone-200",
  // custom orders
  new: "bg-amber-50 text-amber-800 border-amber-200",
  quoted: "bg-sky-50 text-sky-800 border-sky-200",
  in_progress: "bg-violet-50 text-violet-800 border-violet-200",
  ready: "bg-indigo-50 text-indigo-800 border-indigo-200",
  // payments
  unpaid: "bg-[#FBEDEE] text-[#8B1E2D] border-[#E8B9BF]",
  partially_paid: "bg-amber-50 text-amber-800 border-amber-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  partially_refunded: "bg-stone-100 text-stone-700 border-stone-200",
  refunded: "bg-stone-100 text-stone-700 border-stone-200",
  // misc
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  inactive: "bg-stone-100 text-stone-600 border-stone-200",
  low: "bg-[#FBEDEE] text-[#8B1E2D] border-[#E8B9BF]",
  ok: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        STATUS_TONE[status] ?? "bg-stone-100 text-stone-700 border-stone-200"
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {label ?? humanize(status)}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="text-center py-10 px-4 space-y-1">
      <p className="font-serif font-bold text-[#2B170B]">{title}</p>
      {children && <div className="text-sm text-[#8C7A6B]">{children}</div>}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 rounded-lg bg-[#F0E5D8]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-white border border-[#F0E5D8]" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-white border border-[#F0E5D8]" />
    </div>
  );
}

export function DetailList({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-2.5 text-sm">
      {items.map(([k, v]) => (
        <React.Fragment key={k}>
          <dt className="text-[#8C7A6B]">{k}</dt>
          <dd className="text-[#2B170B] break-words min-w-0">{v ?? "—"}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}
