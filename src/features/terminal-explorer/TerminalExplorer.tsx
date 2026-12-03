"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Box,
  Layers,
  Map as MapIcon,
  Maximize2,
  Navigation,
  RotateCcw,
  Search,
  Sun,
  Sunset,
  Moon,
  Accessibility,
  DoorOpen,
  Building2,
} from "lucide-react";
import arch from "@/data/architecture.json";
import { CUISINE_CATEGORIES, OUTLETS, type CuisineCategory } from "@/data/outlets";
import { COMMERCIAL_UNITS } from "@/data/commercial-units";
import { findWalkableRoute } from "@/lib/pathfinding";
import { Floorplan2D } from "@/components/maps/Floorplan2D";
import { useTerminalStore, type ExplorerViewMode, type LightingPreset } from "@/stores/useTerminalStore";

const ExplorerCanvas = dynamic(
  () => import("./ExplorerCanvas").then((m) => m.ExplorerCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-[#140A1C]">
        <img
          src="/media/architecture/terminal-aubergine-atrium.jpg"
          alt="Loading 3D Explorer"
          className="h-full w-full object-cover opacity-70"
        />
      </div>
    ),
  }
);

const outletByUnit = new Map(OUTLETS.map((o) => [o.unitId, o]));
const vacantByUnit = new Map(COMMERCIAL_UNITS.map((v) => [v.unitId, v]));

export function TerminalExplorer() {
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);

  const explorerViewMode = useTerminalStore((s) => s.explorerViewMode);
  const setExplorerViewMode = useTerminalStore((s) => s.setExplorerViewMode);
  const lightingPreset = useTerminalStore((s) => s.lightingPreset);
  const setLightingPreset = useTerminalStore((s) => s.setLightingPreset);
  const selectedUnitId = useTerminalStore((s) => s.selectedUnitId);
  const setSelectedUnitId = useTerminalStore((s) => s.setSelectedUnitId);
  const activeRouteStart = useTerminalStore((s) => s.activeRouteStart);
  const setActiveRouteStart = useTerminalStore((s) => s.setActiveRouteStart);
  const accessibleRouteOnly = useTerminalStore((s) => s.accessibleRouteOnly);
  const setAccessibleRouteOnly = useTerminalStore((s) => s.setAccessibleRouteOnly);

  const [renderMode, setRenderMode] = useState<"3d" | "2d">("3d");
  const [query, setQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState<"All" | "Vacant" | CuisineCategory>("All");
  const [showFacilities, setShowFacilities] = useState(true);
  const [cameraResetToken, setCameraResetToken] = useState(0);

  // Deep-link support (?unit=A01 or ?mode=cutaway)
  useEffect(() => {
    const u = searchParams.get("unit");
    const m = searchParams.get("mode") as ExplorerViewMode | null;
    if (u && (outletByUnit.has(u.toUpperCase()) || vacantByUnit.has(u.toUpperCase()))) {
      setSelectedUnitId(u.toUpperCase());
      setExplorerViewMode("cutaway");
    }
    if (m && ["exterior", "cutaway", "floorplan", "interior"].includes(m)) {
      setExplorerViewMode(m);
    }
  }, [searchParams, setSelectedUnitId, setExplorerViewMode]);

  // Filtered directory list
  const combinedUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const outletMatches = OUTLETS.filter((o) => {
      if (cuisineFilter === "Vacant") return false;
      if (cuisineFilter !== "All" && o.cuisine !== cuisineFilter) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.unitId.toLowerCase().includes(q) ||
        o.cuisine.toLowerCase().includes(q)
      );
    }).map((o) => ({
      unitId: o.unitId,
      title: o.name,
      subtitle: o.cuisine,
      zone: o.zone,
      kind: "outlet" as const,
      nodeId: o.nodeId,
    }));

    const vacantMatches = COMMERCIAL_UNITS.filter((v) => {
      if (cuisineFilter !== "All" && cuisineFilter !== "Vacant") return false;
      if (!q) return true;
      return v.unitId.toLowerCase().includes(q) || v.title.toLowerCase().includes(q);
    }).map((v) => ({
      unitId: v.unitId,
      title: v.title,
      subtitle: `${v.areaSqM} m² Leasing Bay`,
      zone: v.zone,
      kind: "vacant" as const,
      nodeId: v.nodeId,
    }));

    return [...outletMatches, ...vacantMatches];
  }, [query, cuisineFilter]);

  const filterUnitSet = useMemo(() => new Set(combinedUnits.map((u) => u.unitId)), [combinedUnits]);

  const selectedOutlet = selectedUnitId ? outletByUnit.get(selectedUnitId) : undefined;
  const selectedVacant = selectedUnitId ? vacantByUnit.get(selectedUnitId) : undefined;
  const targetNodeId = selectedOutlet?.nodeId ?? selectedVacant?.nodeId ?? null;

  const activeRoute = useMemo(() => {
    if (!targetNodeId) return null;
    const startId = accessibleRouteOnly ? "n_ent_west" : activeRouteStart;
    return findWalkableRoute(startId, targetNodeId, accessibleRouteOnly);
  }, [activeRouteStart, targetNodeId, accessibleRouteOnly]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div ref={containerRef} className="min-h-[calc(100dvh-4rem)] bg-[#140A1C] text-[#EEF2F8]">
      {/* Explorer Toolbar */}
      <div className="border-b border-[#F2A72C]/25 bg-[#21132D] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2A72C]">
              Interactive Architectural Explorer · Conceptual Layout
            </p>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              THE TERMINAL Concourse & Roof Cutaway
            </h1>
          </div>

          <div className="no-scrollbar flex w-full items-center gap-2 overflow-x-auto pb-0.5 lg:w-auto lg:flex-wrap lg:overflow-visible lg:pb-0">
            {/* 2D / 3D Switch */}
            <div className="flex shrink-0 overflow-hidden rounded-xl border border-[#F2A72C]/40 bg-[#140A1C]">
              <button
                type="button"
                onClick={() => setRenderMode("3d")}
                aria-pressed={renderMode === "3d"}
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-3 font-mono text-xs uppercase transition ${
                  renderMode === "3d" ? "bg-[#F2A72C] font-bold text-[#140A1C]" : "text-[#EEF2F8]"
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                3D View
              </button>
              <button
                type="button"
                onClick={() => setRenderMode("2d")}
                aria-pressed={renderMode === "2d"}
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-3 font-mono text-xs uppercase transition ${
                  renderMode === "2d" ? "bg-[#F2A72C] font-bold text-[#140A1C]" : "text-[#EEF2F8]"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                2D Plan
              </button>
            </div>

            {/* Architectural View Modes */}
            {renderMode === "3d" && (
              <div className="flex shrink-0 overflow-hidden rounded-xl border border-[#EEF2F8]/20 bg-[#140A1C]">
                {(
                  [
                    { id: "exterior", label: "Exterior", icon: Box },
                    { id: "cutaway", label: "Roof Cutaway", icon: Layers },
                    { id: "floorplan", label: "Top-Down", icon: MapIcon },
                    { id: "interior", label: "Interior", icon: DoorOpen },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = explorerViewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setExplorerViewMode(mode.id)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 font-mono text-[11px] uppercase transition ${
                        active ? "bg-[#170D20] text-[#F2A72C]" : "text-[#EEF2F8]/80 hover:text-[#F2A72C]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Lighting Presets */}
            {renderMode === "3d" && (
              <div className="flex shrink-0 overflow-hidden rounded-xl border border-[#EEF2F8]/20 bg-[#140A1C]" aria-label="Lighting Atmosphere">
                {(
                  [
                    { id: "day", label: "Day", icon: Sun },
                    { id: "golden", label: "Golden", icon: Sunset },
                    { id: "evening", label: "Evening", icon: Moon },
                  ] as Array<{ id: LightingPreset; label: string; icon: typeof Sun }>
                ).map((lp) => {
                  const Icon = lp.icon;
                  return (
                    <button
                      key={lp.id}
                      type="button"
                      onClick={() => setLightingPreset(lp.id)}
                      aria-label={`${lp.label} lighting`}
                      aria-pressed={lightingPreset === lp.id}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1 px-2.5 font-mono text-[11px] uppercase transition ${
                        lightingPreset === lp.id ? "bg-[#F2A72C] font-bold text-[#140A1C]" : "text-[#EEF2F8]/75"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{lp.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedUnitId(null);
                setExplorerViewMode("exterior");
                setCameraResetToken((t) => t + 1);
              }}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#EEF2F8]/25 px-3 font-mono text-xs uppercase transition hover:border-[#F2A72C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Camera
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen explorer"
              className="hidden min-h-[38px] shrink-0 cursor-pointer items-center rounded-xl border border-[#EEF2F8]/25 px-2.5 text-[#EEF2F8] transition hover:border-[#F2A72C] sm:inline-flex"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Viewport + Sidebar / Bottom Sheet */}
      <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
        {/* Left/Top Viewport */}
        <div className="relative h-[46dvh] min-h-[310px] border-b border-[#EEF2F8]/15 lg:col-span-8 lg:h-[calc(100dvh-9.5rem)] lg:border-b-0 lg:border-r">
          {renderMode === "3d" ? (
            <ExplorerCanvas
              viewMode={explorerViewMode}
              lighting={lightingPreset}
              selectedUnitId={selectedUnitId}
              onSelectUnit={(id) => {
                setSelectedUnitId(id);
                if (explorerViewMode === "exterior") setExplorerViewMode("cutaway");
              }}
              route={activeRoute}
              showFacilities={showFacilities}
              cameraResetToken={cameraResetToken}
            />
          ) : (
            <div className="h-full overflow-y-auto p-4">
              <Floorplan2D
                selectedUnitId={selectedUnitId}
                onSelectUnit={(id) => setSelectedUnitId(id)}
                route={activeRoute}
                showFacilities={showFacilities}
                filterUnitIds={filterUnitSet}
              />
            </div>
          )}

          {/* Selected Unit Floating Card (Desktop & Mobile overlay) */}
          {(selectedOutlet || selectedVacant) && (
            <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-[#F2A72C]/55 bg-[#140A1C]/95 p-4 shadow-2xl backdrop-blur-md sm:left-4 sm:right-auto sm:w-96">
              {selectedOutlet ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2A72C]">
                        UNIT {selectedOutlet.unitId} · {selectedOutlet.cuisine}
                      </span>
                      <h2 className="mt-0.5 text-lg font-bold text-[#EEF2F8]">{selectedOutlet.name}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUnitId(null)}
                      className="cursor-pointer font-mono text-xs text-[#EEF2F8]/70 hover:text-[#F2A72C]"
                    >
                      Close ✕
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-[#EEF2F8]/80">{selectedOutlet.description}</p>
                  {activeRoute?.found && (
                    <div className="mt-3 border-t border-[#EEF2F8]/12 pt-2 font-mono text-[11px] text-[#F2A72C]">
                      Walkable path: {activeRoute.distanceMetres} m (~{activeRoute.estimatedMinutes} min)
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      href={`/outlets/${selectedOutlet.slug}`}
                      className="inline-flex min-h-[38px] items-center bg-[#F2A72C] px-3.5 py-1.5 font-mono text-xs font-bold uppercase text-[#140A1C]"
                    >
                      Open Outlet Page →
                    </Link>
                  </div>
                </>
              ) : selectedVacant ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#F2A72C]">
                        {selectedVacant.unitId} · COMMERCIAL LEASING
                      </span>
                      <h2 className="mt-0.5 text-lg font-bold text-[#EEF2F8]">{selectedVacant.title}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUnitId(null)}
                      className="cursor-pointer font-mono text-xs text-[#EEF2F8]/70 hover:text-[#F2A72C]"
                    >
                      Close ✕
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-[#EEF2F8]/80">
                    {selectedVacant.areaSqM} m² ({selectedVacant.areaSqFt} sq ft) · {selectedVacant.recommendedUse}
                  </p>
                  <div className="mt-3">
                    <Link
                      href={`/leasing?unit=${selectedVacant.unitId}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#F2A72C] px-3.5 py-1.5 font-mono text-xs font-bold uppercase text-[#140A1C]"
                    >
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Enquire About {selectedVacant.unitId}
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>

        {/* Right Side Control Panel: Search, Filters, Routing & Unit List */}
        <aside className="flex flex-col bg-[#140A1C] lg:col-span-4 lg:h-[calc(100dvh-9.5rem)]">
          <div className="space-y-3 border-b border-[#EEF2F8]/12 p-4">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F2A72C]" aria-hidden="true" />
              <label htmlFor="explorer-search" className="sr-only">
                Find outlet or vacant unit
              </label>
              <input
                id="explorer-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search unit or brand (e.g., Subway, V02)..."
                className="min-h-[42px] w-full border border-[#EEF2F8]/20 bg-[#140A1C] pl-9 pr-3 font-mono text-xs text-[#EEF2F8] placeholder:text-[#EEF2F8]/45 focus:border-[#F2A72C] focus:outline-none"
              />
            </div>

            {/* Category filter */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="explorer-filter" className="sr-only">
                  Filter by genre
                </label>
                <select
                  id="explorer-filter"
                  value={cuisineFilter}
                  onChange={(e) => setCuisineFilter(e.target.value as "All" | "Vacant" | CuisineCategory)}
                  className="min-h-[40px] w-full cursor-pointer border border-[#EEF2F8]/20 bg-[#140A1C] px-2.5 font-mono text-xs text-[#EEF2F8]"
                >
                  <option value="All">All Units (45)</option>
                  <option value="Vacant">Vacant Leasing (5)</option>
                  {CUISINE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowFacilities(!showFacilities)}
                aria-pressed={showFacilities}
                className={`min-h-[40px] cursor-pointer border px-2.5 font-mono text-[11px] uppercase ${
                  showFacilities
                    ? "border-[#F2A72C] bg-[#21132D] text-[#F2A72C]"
                    : "border-[#EEF2F8]/20 text-[#EEF2F8]/75"
                }`}
              >
                {showFacilities ? "Facilities: On" : "Facilities: Off"}
              </button>
            </div>

            {/* Walking Directions Start Point */}
            <div className="border border-[#EEF2F8]/12 bg-[#140A1C] p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#F2A72C]">
                  <Navigation className="h-3 w-3" aria-hidden="true" />
                  Corridor Wayfinding Start
                </span>
                <button
                  type="button"
                  onClick={() => setAccessibleRouteOnly(!accessibleRouteOnly)}
                  aria-pressed={accessibleRouteOnly}
                  className={`inline-flex cursor-pointer items-center gap-1 px-2 py-0.5 font-mono text-[10px] ${
                    accessibleRouteOnly ? "bg-[#F2A72C] font-bold text-[#140A1C]" : "border border-[#EEF2F8]/25 text-[#EEF2F8]/75"
                  }`}
                >
                  <Accessibility className="h-3 w-3" aria-hidden="true" />
                  Step-Free
                </button>
              </div>
              <label htmlFor="route-start-select" className="sr-only">
                Starting entrance
              </label>
              <select
                id="route-start-select"
                value={accessibleRouteOnly ? "n_ent_west" : activeRouteStart}
                disabled={accessibleRouteOnly}
                onChange={(e) => setActiveRouteStart(e.target.value)}
                className="mt-2 min-h-[38px] w-full cursor-pointer border border-[#EEF2F8]/20 bg-[#1C1028] px-2.5 font-mono text-xs text-[#EEF2F8] disabled:opacity-60"
              >
                {arch.entrances.map((ent) => (
                  <option key={ent.id} value={ent.nodeId}>
                    From: {ent.name}
                  </option>
                ))}
              </select>

              {activeRoute?.found && (
                <ol className="mt-2.5 space-y-1 border-t border-[#EEF2F8]/10 pt-2 font-mono text-[10px] text-[#EEF2F8]/80">
                  {activeRoute.directions.map((step, i) => (
                    <li key={i}>
                      {i + 1}. {step}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          {/* Scrollable Accessible DOM Directory */}
          <div className="flex-1 overflow-y-auto p-3">
            <p className="px-1 pb-2 font-mono text-[10px] uppercase tracking-widest text-[#EEF2F8]/60">
              {combinedUnits.length} Matching Spaces (Click to Focus)
            </p>
            <div className="space-y-1.5">
              {combinedUnits.map((u) => {
                const active = selectedUnitId === u.unitId;
                return (
                  <button
                    key={u.unitId}
                    type="button"
                    onClick={() => {
                      setSelectedUnitId(u.unitId);
                      if (renderMode === "3d" && explorerViewMode === "exterior") {
                        setExplorerViewMode("cutaway");
                      }
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-[#F2A72C] bg-[#170D20]"
                        : "border-[#EEF2F8]/12 bg-[#140A1C] hover:border-[#F2A72C]/50"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-semibold text-[#EEF2F8]">{u.title}</p>
                      <p className="truncate font-mono text-[10px] text-[#EEF2F8]/70">
                        {u.subtitle} · {u.zone}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 font-mono text-[11px] font-bold ${
                        u.kind === "vacant"
                          ? "border border-[#F2A72C] text-[#F2A72C]"
                          : "bg-[#21132D] text-[#F2A72C]"
                      }`}
                    >
                      {u.unitId}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
