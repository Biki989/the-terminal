"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, ArrowUpRight, Filter } from "lucide-react";
import { CUISINE_CATEGORIES, OUTLETS, type CuisineCategory } from "@/data/outlets";
import { useTerminalStore } from "@/stores/useTerminalStore";

export function RailwayBoard() {
  const [query, setQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState<"All" | CuisineCategory>("All");
  const [page, setPage] = useState(0);
  const reducedMotion = useTerminalStore((s) => s.reducedMotion);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OUTLETS.filter((o) => {
      const matchesCuisine = cuisineFilter === "All" || o.cuisine === cuisineFilter;
      const matchesQ =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.cuisine.toLowerCase().includes(q) ||
        o.unitId.toLowerCase().includes(q) ||
        o.zone.toLowerCase().includes(q);
      return matchesCuisine && matchesQ;
    });
  }, [query, cuisineFilter]);

  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleRows = filtered.slice(currentPage * pageSize, currentPage * pageSize + pageSize);

  return (
    <section aria-labelledby="railway-board-heading" className="bg-[#211D1A] py-14 text-[#F2E8D8] sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#E6AB3C]/25 pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#E6AB3C]">
              Concierge Departure Board · Illustrative Line-Up
            </p>
            <h2 id="railway-board-heading" className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
              Station Concourse Directory
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#F2E8D8]/75">
              Search or filter all 40 illustrative kitchens and cafés across the concourse.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <label htmlFor="board-search" className="sr-only">
              Search outlet, unit, or cuisine
            </label>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E6AB3C]" aria-hidden="true" />
              <input
                id="board-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search Subway, chai, A07..."
                className="min-h-[44px] w-full rounded-xl border border-[#E6AB3C]/35 bg-[#171412] pl-10 pr-3 font-mono text-xs text-[#F2E8D8] placeholder:text-[#F2E8D8]/45 focus:border-[#E6AB3C] focus:outline-none"
              />
            </div>

            <div className="relative flex w-full items-center sm:w-auto">
              <Filter className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#E6AB3C]" aria-hidden="true" />
              <label htmlFor="board-cuisine" className="sr-only">
                Filter by cuisine
              </label>
              <select
                id="board-cuisine"
                value={cuisineFilter}
                onChange={(e) => {
                  setCuisineFilter(e.target.value as "All" | CuisineCategory);
                  setPage(0);
                }}
                className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#E6AB3C]/35 bg-[#171412] pl-9 pr-4 font-mono text-xs text-[#F2E8D8] focus:border-[#E6AB3C] focus:outline-none sm:w-auto"
              >
                <option value="All">All Cuisines (40)</option>
                {CUISINE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Column Header (Desktop/Tablet) */}
        <div className="mt-6 hidden grid-cols-12 gap-3 px-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E6AB3C]/80 md:grid">
          <span className="col-span-2">Unit</span>
          <span className="col-span-4">Outlet Identity</span>
          <span className="col-span-3">Cuisine</span>
          <span className="col-span-2">Concourse Zone</span>
          <span className="col-span-1 text-right">Go</span>
        </div>

        {/* Split-flap rows (compact mobile card layout + desktop table layout) */}
        <div className="mt-3 space-y-2.5" role="region" aria-live="polite" aria-label="Station directory results">
          {visibleRows.length === 0 ? (
            <div className="rounded-xl border border-[#F2E8D8]/15 bg-[#171412] p-8 text-center font-mono text-sm text-[#F2E8D8]/75">
              No outlets match &ldquo;{query}&rdquo;.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCuisineFilter("All");
                }}
                className="cursor-pointer text-[#E6AB3C] underline"
              >
                Reset board filters
              </button>
            </div>
          ) : (
            visibleRows.map((outlet, idx) => (
              <Link
                key={outlet.unitId}
                href={`/outlets/${outlet.slug}`}
                style={reducedMotion ? undefined : { transitionDelay: `${idx * 18}ms` }}
                className="group grid grid-cols-12 items-center gap-2 rounded-xl border border-[#E6AB3C]/20 bg-[#181513] px-3 py-3 transition duration-150 hover:border-[#E6AB3C] hover:bg-[#2a1a18] active:scale-[0.99] md:gap-3"
              >
                <div className="col-span-10 flex items-center gap-2 md:col-span-2">
                  <span className="split-flap-cell inline-flex min-w-[3.2rem] justify-center rounded-md px-2 py-1 font-mono text-xs font-bold tabular-nums tracking-widest text-[#E6AB3C]">
                    {outlet.unitId}
                  </span>
                  {outlet.isIndependentConcept && (
                    <span className="rounded-md border border-[#C45C43]/50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#C45C43]">
                      Original
                    </span>
                  )}
                  <span className="truncate font-mono text-[11px] text-[#F2E8D8]/65 md:hidden">
                    {outlet.cuisine}
                  </span>
                </div>

                <div className="col-span-2 flex justify-end md:col-span-1 md:order-last">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6AB3C]/35 text-[#E6AB3C] transition group-hover:bg-[#E6AB3C] group-hover:text-[#211D1A]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="col-span-12 md:col-span-4">
                  <span className="split-flap-cell inline-block w-full truncate rounded-lg px-2.5 py-1.5 font-mono text-sm font-semibold tracking-wide text-[#F2E8D8] group-hover:text-[#E6AB3C]">
                    {outlet.name.toUpperCase()}
                  </span>
                </div>

                <div className="hidden md:col-span-3 md:block">
                  <span className="font-mono text-xs text-[#F2E8D8]/75">{outlet.cuisine}</span>
                </div>

                <div className="col-span-12 flex items-center justify-between font-mono text-[11px] text-[#F2E8D8]/60 md:col-span-2 md:block">
                  <span>{outlet.zone}</span>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Pagination & Full Directory Link */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F2E8D8]/12 pt-5">
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#F2E8D8]/70">
            <span>
              {filtered.length === 0 ? 0 : currentPage * pageSize + 1}–
              {Math.min((currentPage + 1) * pageSize, filtered.length)} of {filtered.length}
            </span>
            {pageCount > 1 && (
              <div className="ml-2 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-[#F2E8D8]/25 px-3 py-1 transition hover:border-[#E6AB3C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={currentPage >= pageCount - 1}
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-[#F2E8D8]/25 px-3 py-1 transition hover:border-[#E6AB3C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <Link
            href="/outlets"
            className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E6AB3C] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#E6AB3C] transition hover:bg-[#E6AB3C] hover:text-[#211D1A] sm:w-auto"
          >
            View All 40 Outlets & Map
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
