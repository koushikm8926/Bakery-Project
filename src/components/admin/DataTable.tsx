"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { inputCls } from "@/components/admin/ui";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  /** Value used for sorting; omit to make the column unsortable. */
  sortValue?: (row: T) => string | number;
  className?: string;
  /** Hide on small screens to keep tables readable on phones. */
  hideOnMobile?: boolean;
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  /** Text searched by the search box. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  filters?: { label: string; options: { value: string; label: string }[]; match: (row: T, value: string) => boolean };
  onRowHref?: (row: T) => string;
  pageSize?: number;
  empty?: string;
  toolbar?: React.ReactNode;
};

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchText,
  searchPlaceholder = "Search…",
  filters,
  onRowHref,
  pageSize = 15,
  empty = "Nothing here yet.",
  toolbar,
}: Props<T>) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows.filter(
      (r) =>
        (!needle || !searchText || searchText(r).toLowerCase().includes(needle)) &&
        (!filters || filter === "all" || filters.match(r, filter))
    );
    const col = sort && columns.find((c) => c.key === sort.key);
    if (col?.sortValue && sort) {
      const get = col.sortValue;
      out = [...out].sort((a, b) => {
        const av = get(a);
        const bv = get(b);
        return (av < bv ? -1 : av > bv ? 1 : 0) * sort.dir;
      });
    }
    return out;
  }, [rows, q, filter, filters, searchText, sort, columns]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages - 1);
  const slice = visible.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (key: string) => {
    setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));
  };

  return (
    <div className="space-y-3">
      {(searchText || filters || toolbar) && (
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          {searchText && (
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#A8978A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(0);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className={`${inputCls} pl-9`}
              />
            </div>
          )}
          {filters && (
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(0);
              }}
              aria-label={filters.label}
              className={`${inputCls} sm:w-48`}
            >
              <option value="all">All {filters.label.toLowerCase()}</option>
              {filters.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          {toolbar && <div className="sm:ml-auto flex gap-2">{toolbar}</div>}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#F0E5D8] bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#FBF7F1] text-left">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8C7A6B] whitespace-nowrap ${
                    c.hideOnMobile ? "hidden md:table-cell" : ""
                  } ${c.className ?? ""}`}
                  aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                >
                  {c.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 hover:text-[#3A1407]"
                    >
                      {c.header}
                      {sort?.key === c.key &&
                        (sort.dir === 1 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EDE3]">
            {slice.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-[#8C7A6B]">
                  {q || filter !== "all" ? "No matches. Try a different search or filter." : empty}
                </td>
              </tr>
            ) : (
              slice.map((row) => {
                const href = onRowHref?.(row);
                return (
                  <tr
                    key={rowKey(row)}
                    className={href ? "hover:bg-[#FFFBF5] cursor-pointer" : "hover:bg-[#FFFDF9]"}
                    onClick={href ? (e) => {
                      // Let inner links/buttons handle their own clicks
                      if ((e.target as HTMLElement).closest("a,button,input,select,label,dialog")) return;
                      router.push(href);
                    } : undefined}
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={`px-4 py-3 align-middle ${c.hideOnMobile ? "hidden md:table-cell" : ""} ${c.className ?? ""}`}
                      >
                        {c.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {visible.length > pageSize && (
        <div className="flex items-center justify-between text-xs text-[#8C7A6B]">
          <span>
            {current * pageSize + 1}–{Math.min(visible.length, (current + 1) * pageSize)} of {visible.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(current - 1)}
              disabled={current === 0}
              className="p-1.5 rounded-lg border border-[#E8DCCF] bg-white disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2">
              Page {current + 1} of {pages}
            </span>
            <button
              type="button"
              onClick={() => setPage(current + 1)}
              disabled={current >= pages - 1}
              className="p-1.5 rounded-lg border border-[#E8DCCF] bg-white disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
