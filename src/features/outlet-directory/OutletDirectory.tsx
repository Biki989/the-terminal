"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { LayoutGrid, List, Map as MapIcon, Search, ArrowUpRight, Sparkles } from "lucide-react";
import { CUISINE_CATEGORIES, OUTLETS, type CuisineCategory } from "@/data/outlets";
import { Floorplan2D } from "@/components/maps/Floorplan2D";
import { findWalkableRoute } from "@/lib/pathfinding";

export function OutletDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCuisine = (searchParams.get("cuisine") as "All" | CuisineCategory) || "All";
  const initialSort = (searchParams.get("sort") as "unit" | "name" | "featured") || "featured";
  const initialView = (searchParams.get("view") as "grid" | "list" | "map") || "grid";

  const [query, setQuery] = useState(initialQuery);
  const [cuisine, setCuisine] = useState<"All" | CuisineCategory>(initialCuisine);
  const [sortBy, setSortBy] = useState<"unit" | "name" | "featured">(initialSort);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">(initialView);
  const [selectedMapUnit, setSelectedMapUnit] = useState<string | null>(OUTLETS[0]?.unitId ?? null);

  const syncUrl = (next: { q?: string; cuisine?: string; sort?: string; view?: string }) => {
    const params = new URLSearchParams();
    const nq = next.q ?? query;
    const nc = next.cuisine ?? cuisine;
    const ns = next.sort ?? sortBy;
    const nv = next.view ?? viewMode;
    if (nq) params.set("q", nq);
    if (nc !== "All") params.set("cuisine", nc);
    if (ns !== "featured") params.set("sort", ns);
    if (nv !== "grid") params.set("view", nv);
    const qs = params.toString();
    router.replace(qs ? `/outlets?${qs}` : "/outlets", { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = OUTLETS.filter((o) => {
      if (cuisine !== "All" && o.cuisine !== cuisine) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.cuisine.toLowerCase().includes(q) ||
        o.unitId.toLowerCase().includes(q) ||
        o.tags.some((t) => t.toLowerCase().includes(q)) ||
        o.signatureDishes.some((d) => d.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "unit") return a.unitId.localeCompare(b.unitId);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.unitId.localeCompare(b.unitId);
    });
  }, [query, cuisine, sortBy]);

  const filterUnitSet = useMemo(() => new Set(filtered.map((o) => o.unitId)), [filtered]);
  const mapOutlet = OUTLETS.find((o) => o.unitId === selectedMapUnit);
  const mapRoute = useMemo(() => {
    if (!mapOutlet) return null;
    return findWalkableRoute("n_ent_main", mapOutlet.nodeId);
  }, [mapOutlet]);

  return (
    <div className="bg-[#F2E8D8] text-[#211D1A]">
      {/* Editorial Header */}
      <section className="border-b border-[#211D1A]/15 bg-[#761E1A] py-14 text-[#F2E8D8] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#E6AB3C]">
            Culinary & Café Directory · 40 Illustrative Kitchens
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Every flavour along{" "}
            <span className="font-serif italic font-normal text-[#E6AB3C]">the concourse.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F2E8D8]/82 sm:text-base">
            Explore global quick-service favourites, 24×7 specialty roasteries, Indian heritage kitchens, and five original Assamese culinary concepts. All tenants represent illustrative showcase concepts until confirmed.
          </p>
        </div>
      </section>

      {/* Controls Bar */}
      <section className="sticky top-16 z-30 border-b border-[#211D1A]/15 bg-[#EFE3D0]/95 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[230px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#761E1A]" aria-hidden="true" />
              <label htmlFor="directory-search" className="sr-only">
                Search restaurants
              </label>
              <input
                id="directory-search"
                type="search"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  syncUrl({ q: val });
                }}
                placeholder="Search Subway, pizza, momos, chai..."
                className="min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] pl-9 pr-3 text-sm text-[#211D1A] placeholder:text-[#4E423B]/70 focus:border-[#761E1A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="directory-sort" className="sr-only">
                Sort outlets
              </label>
              <select
                id="directory-sort"
                value={sortBy}
                onChange={(e) => {
                  const v = e.target.value as "unit" | "name" | "featured";
                  setSortBy(v);
                  syncUrl({ sort: v });
                }}
                className="min-h-[44px] cursor-pointer border border-[#211D1A]/25 bg-[#F2E8D8] px-3 font-mono text-xs uppercase text-[#211D1A]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name">Sort: A – Z</option>
                <option value="unit">Sort: Unit ID</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs text-[#4E423B]" aria-live="polite">
              <strong className="text-[#761E1A]">{filtered.length}</strong> of {OUTLETS.length} outlets
            </p>

            <div className="flex border border-[#211D1A]/25 bg-[#F2E8D8]" role="group" aria-label="Directory View Mode">
              {(
                [
                  { id: "grid", label: "Grid", icon: LayoutGrid },
                  { id: "list", label: "List", icon: List },
                  { id: "map", label: "Map", icon: MapIcon },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setViewMode(m.id);
                      syncUrl({ view: m.id });
                    }}
                    aria-pressed={active}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 px-3 font-mono text-xs uppercase ${
                      active ? "bg-[#761E1A] text-[#F2E8D8]" : "text-[#211D1A] hover:bg-[#E5D7C1]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Cuisine Pills */}
        <div className="mx-auto mt-3 flex max-w-7xl flex-wrap gap-1.5 px-4 sm:px-6 lg:px-8">
          {(["All", ...CUISINE_CATEGORIES] as const).map((cat) => {
            const active = cuisine === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCuisine(cat);
                  syncUrl({ cuisine: cat });
                }}
                aria-pressed={active}
                className={`min-h-[36px] cursor-pointer px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition ${
                  active
                    ? "bg-[#761E1A] text-[#E6AB3C]"
                    : "border border-[#211D1A]/20 bg-[#F2E8D8] text-[#211D1A] hover:border-[#761E1A]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Directory Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filtered.length === 0 ? (
          <div className="border border-[#211D1A]/20 bg-[#EFE3D0] p-12 text-center">
            <p className="text-xl font-bold text-[#761E1A]">No culinary concepts match your filters.</p>
            <p className="mt-2 text-sm text-[#4E423B]">
              Try clearing your search term or switching back to all cuisine genres.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCuisine("All");
                syncUrl({ q: "", cuisine: "All" });
              }}
              className="mt-5 min-h-[44px] cursor-pointer bg-[#761E1A] px-5 py-2 font-mono text-xs uppercase tracking-wider text-[#F2E8D8]"
            >
              Reset Directory Filters
            </button>
          </div>
        ) : viewMode === "map" ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Floorplan2D
                selectedUnitId={selectedMapUnit}
                onSelectUnit={setSelectedMapUnit}
                route={mapRoute}
                filterUnitIds={filterUnitSet}
              />
            </div>
            <div className="lg:col-span-5">
              {mapOutlet ? (
                <div className="border border-[#211D1A]/20 bg-[#EFE3D0] p-6">
                  <img
                    src={mapOutlet.heroImage}
                    alt={mapOutlet.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="mt-4 flex items-center justify-between font-mono text-xs text-[#761E1A]">
                    <span>UNIT {mapOutlet.unitId}</span>
                    <span>{mapOutlet.zone}</span>
                  </div>
                  <h2 className="mt-1 text-2xl font-bold">{mapOutlet.name}</h2>
                  <p className="mt-2 text-sm text-[#4E423B]">{mapOutlet.description}</p>
                  {mapRoute?.found && (
                    <p className="mt-3 border-t border-[#211D1A]/15 pt-3 font-mono text-xs text-[#761E1A]">
                      Route from Grand Central Portal: {mapRoute.distanceMetres} m (~{mapRoute.estimatedMinutes} min)
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      href={`/outlets/${mapOutlet.slug}`}
                      className="inline-flex min-h-[44px] items-center bg-[#761E1A] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F2E8D8]"
                    >
                      Open Outlet Profile →
                    </Link>
                    <Link
                      href={`/explore?unit=${mapOutlet.unitId}`}
                      className="inline-flex min-h-[44px] items-center border border-[#761E1A] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#761E1A]"
                    >
                      Locate in 3D
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="border border-[#211D1A]/20 bg-[#EFE3D0] p-6 font-mono text-sm">
                  Select any unit booth on the floorplan to view details and corridor directions.
                </div>
              )}
            </div>
          </div>
        ) : viewMode === "list" ? (
          <div className="divide-y divide-[#211D1A]/15 border border-[#211D1A]/15 bg-[#EFE3D0]">
            {filtered.map((o) => (
              <Link
                key={o.unitId}
                href={`/outlets/${o.slug}`}
                className="group flex flex-col justify-between gap-4 p-5 transition hover:bg-[#E5D7C1] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <span className="shrink-0 bg-[#761E1A] px-2.5 py-1 font-mono text-xs font-bold text-[#E6AB3C]">
                    {o.unitId}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-[#211D1A] group-hover:text-[#761E1A]">{o.name}</h2>
                      {o.isIndependentConcept && (
                        <span className="inline-flex items-center gap-1 border border-[#761E1A]/40 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#761E1A]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Original Concept
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-[#4E423B]">{o.description}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-4 font-mono text-xs text-[#761E1A]">
                  <span>{o.cuisine}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((o) => (
              <Link
                key={o.unitId}
                href={`/outlets/${o.slug}`}
                className="group flex flex-col overflow-hidden border border-[#211D1A]/15 bg-[#EFE3D0] transition hover:border-[#761E1A]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#211D1A]">
                  <img
                    src={o.thumbnail}
                    alt={`${o.name} — ${o.cuisine}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="bg-[#211D1A]/90 px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest text-[#E6AB3C]">
                      UNIT {o.unitId}
                    </span>
                    {o.isIndependentConcept && (
                      <span className="bg-[#761E1A] px-2 py-1 font-mono text-[10px] uppercase text-[#F2E8D8]">
                        Original
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#761E1A]">
                      {o.cuisine}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#211D1A] group-hover:text-[#761E1A]">
                      {o.name}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-[#4E423B]">{o.description}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#211D1A]/12 pt-3 font-mono text-[11px] text-[#761E1A]">
                    <span>{o.zone}</span>
                    <span>Explore Menu →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
