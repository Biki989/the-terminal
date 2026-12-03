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
    <section aria-labelledby="railway-board-heading" className="bg-[#170D20] py-16 text-[#EEF2F8] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#EEF2F8]/12 pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#DFD5F2]">
              Concierge Concourse Index · 40 Illustrative Kitchens
            </p>
            <h2 id="railway-board-heading" className="mt-2 font-serif text-3xl tracking-tight text-[#EEF2F8] sm:text-5xl">
              Station Concourse Directory
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#AAB6CA]">
              Search live concepts, units, and regional kitchens across the concourse.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <label htmlFor="board-search" className="sr-only">
              Search outlet, unit, or cuisine
            </label>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F2A72C]" aria-hidden="true" />
              <input
                id="board-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Search Subway, chai, A07..."
                className="min-h-[44px] w-full rounded-full border border-[#EEF2F8]/18 bg-[#21132D] pl-10 pr-4 font-mono text-xs text-[#EEF2F8] placeholder:text-[#AAB6CA]/65 focus:border-[#F2A72C] focus:outline-none"
              />
            </div>

            <div className="relative flex w-full items-center sm:w-auto">
              <Filter className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#DFD5F2]" aria-hidden="true" />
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
                className="min-h-[44px] w-full cursor-pointer rounded-full border border-[#EEF2F8]/18 bg-[#21132D] pl-9 pr-5 font-mono text-xs text-[#EEF2F8] focus:border-[#F2A72C] focus:outline-none sm:w-auto"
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

        {/* Column Header */}
        <div className="mt-6 hidden grid-cols-12 gap-3 px-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#DFD5F2]/80 md:grid">
          <span className="col-span-2">Unit</span>
          <span className="col-span-4">Studio Identity</span>
          <span className="col-span-3">Cuisine</span>
          <span className="col-span-2">Concourse Zone</span>
          <span className="col-span-1 text-right">Go</span>
        </div>

        {/* Departure Rows */}
        <div className="mt-3 space-y-2.5" role="region" aria-live="polite" aria-label="Station directory results">
          {visibleRows.length === 0 ? (
            <div className="rounded-2xl border border-[#EEF2F8]/12 bg-[#21132D] p-8 text-center font-mono text-sm text-[#AAB6CA]">
              No outlets match &ldquo;{query}&rdquo;.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCuisineFilter("All");
                }}
                className="cursor-pointer text-[#F2A72C] underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            visibleRows.map((outlet, idx) => (
              <Link
                key={outlet.unitId}
                href={`/outlets/${outlet.slug}`}
                style={reducedMotion ? undefined : { transitionDelay: `${idx * 16}ms` }}
                className="group grid grid-cols-12 items-center gap-2 rounded-2xl border border-[#EEF2F8]/10 bg-[#21132D]/75 px-3 py-3 transition duration-150 hover:border-[#F2A72C]/65 hover:bg-[#291738] active:scale-[0.99] md:gap-3"
              >
                <div className="col-span-10 flex items-center gap-2 md:col-span-2">
                  <span className="split-flap-cell inline-flex min-w-[3.2rem] justify-center rounded-lg px-2 py-1 font-mono text-xs font-bold tabular-nums tracking-widest text-[#F2A72C]">
                    {outlet.unitId}
                  </span>
                  {outlet.isIndependentConcept && (
                    <span className="rounded-full border border-[#DFD5F2]/35 bg-[#DFD5F2]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DFD5F2]">
                      Original
                    </span>
                  )}
                  <span className="truncate font-mono text-[11px] text-[#AAB6CA] md:hidden">
                    {outlet.cuisine}
                  </span>
                </div>

                <div className="col-span-2 flex justify-end md:col-span-1 md:order-last">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EEF2F8]/18 text-[#EEF2F8] transition group-hover:border-[#F2A72C] group-hover:bg-[#F2A72C] group-hover:text-[#140A1C]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="col-span-12 md:col-span-4">
                  <span className="split-flap-cell inline-block w-full truncate rounded-lg px-3 py-1.5 font-mono text-sm font-semibold tracking-wide text-[#EEF2F8] group-hover:text-[#F2A72C]">
                    {outlet.name.toUpperCase()}
                  </span>
                </div>

                <div className="hidden md:col-span-3 md:block">
                  <span className="font-mono text-xs text-[#DFD5F2]/85">{outlet.cuisine}</span>
                </div>

                <div className="col-span-12 font-mono text-[11px] text-[#AAB6CA] md:col-span-2">
                  <span>{outlet.zone}</span>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Pagination & Full Directory CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF2F8]/10 pt-5">
          <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#AAB6CA]">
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
                  className="min-h-[38px] cursor-pointer rounded-full border border-[#EEF2F8]/20 px-3.5 py-1 transition hover:border-[#F2A72C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={currentPage >= pageCount - 1}
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  className="min-h-[38px] cursor-pointer rounded-full border border-[#EEF2F8]/20 px-3.5 py-1 transition hover:border-[#F2A72C] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <Link
            href="/outlets"
            className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#F2A72C] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#F2A72C] transition hover:bg-[#F2A72C] hover:text-[#140A1C] sm:w-auto"
          >
            View All 40 Outlets
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
