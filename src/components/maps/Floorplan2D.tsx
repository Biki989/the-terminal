"use client";

import floorplan from "@/data/floorplan.json";
import arch from "@/data/architecture.json";
import { OUTLETS } from "@/data/outlets";
import { COMMERCIAL_UNITS } from "@/data/commercial-units";
import type { RouteResult } from "@/lib/pathfinding";

interface Floorplan2DProps {
  selectedUnitId: string | null;
  onSelectUnit?: (unitId: string) => void;
  route?: RouteResult | null;
  showFacilities?: boolean;
  filterUnitIds?: Set<string> | null;
  compact?: boolean;
}

const outletByUnit = new Map(OUTLETS.map((o) => [o.unitId, o]));
const vacantByUnit = new Map(COMMERCIAL_UNITS.map((v) => [v.unitId, v]));

export function Floorplan2D({
  selectedUnitId,
  onSelectUnit,
  route,
  showFacilities = true,
  filterUnitIds = null,
  compact = false,
}: Floorplan2DProps) {
  // SVG space: X = world X (-14 .. +14), Y = -world Z (-10 .. +32) so South Front is at bottom!
  // Let's map world Z=+9.5 (front street) -> svgY = 39.5, world Z=-31.5 (north wall) -> svgY = 0
  // Formula: sy(z) = 32.0 - z  (so z=+9 -> 23? No: z=+9 -> sy=41? Wait: if front is bottom: sy(z) = z + 32 -> z=-31.5 is top 0.5, z=+9.5 is bottom 41.5!)
  const sy = (z: number) => z + 32;

  const routePoints =
    route?.found && route.waypoints.length > 1
      ? route.waypoints.map(([x, , z]) => `${x},${sy(z)}`).join(" ")
      : null;

  return (
    <div className={`w-full overflow-hidden border border-[#F2E8D8]/20 bg-[#1B1614] ${compact ? "p-2" : "p-4"}`}>
      <svg
        viewBox="-14 -0.5 28 42.5"
        className="mx-auto h-auto max-h-[640px] w-full"
        role="img"
        aria-label="Conceptual 2D Floorplan of THE TERMINAL showing 40 outlets, 5 vacant commercial units, walkable corridors, and seating commons"
      >
        {/* Building envelope */}
        <rect x="-12" y={sy(-30.5)} width="24" height="37" fill="#2A1412" stroke="#C45C43" strokeWidth="0.22" />
        {/* Front 5-gable veranda steps indicator */}
        <rect x="-3.1" y={sy(6.5)} width="6.2" height="2.6" fill="#40100F" stroke="#E6AB3C" strokeWidth="0.14" />
        <text x="0" y={sy(8.1)} textAnchor="middle" fill="#E6AB3C" fontSize="0.82" fontFamily="monospace">
          MAIN PORTAL (BAY 3)
        </text>

        {/* Walkable Corridors */}
        {floorplan.corridors.map((c) => {
          if (c.x !== undefined && c.zStart !== undefined && c.zEnd !== undefined) {
            const top = Math.min(sy(c.zStart), sy(c.zEnd));
            const h = Math.abs(sy(c.zStart) - sy(c.zEnd));
            return (
              <rect
                key={c.name}
                x={c.x - c.width / 2}
                y={top}
                width={c.width}
                height={h}
                fill="#332724"
                opacity="0.7"
              />
            );
          }
          if (c.z !== undefined && c.xStart !== undefined && c.xEnd !== undefined) {
            const left = Math.min(c.xStart, c.xEnd);
            const w = Math.abs(c.xEnd - c.xStart);
            return (
              <rect
                key={c.name}
                x={left}
                y={sy(c.z) - c.width / 2}
                width={w}
                height={c.width}
                fill="#332724"
                opacity="0.7"
              />
            );
          }
          return null;
        })}

        {/* Central Seating Clusters (250 Seats) */}
        {floorplan.seating.map((s) => (
          <rect
            key={s.id}
            x={s.x - 0.8}
            y={sy(s.z) - 0.5}
            width="1.6"
            height="1.0"
            rx="0.15"
            fill="#5C3B31"
            stroke="#C45C43"
            strokeWidth="0.06"
          />
        ))}

        {/* Restrooms at North Corners */}
        <rect x="-11.2" y={sy(-30.2)} width="3.5" height="2.2" fill="#211D1A" stroke="#F2E8D8" strokeWidth="0.08" opacity="0.75" />
        <text x="-9.45" y={sy(-29.0)} textAnchor="middle" fill="#F2E8D8" fontSize="0.6" fontFamily="monospace">
          WC (W)
        </text>
        <rect x="7.7" y={sy(-30.2)} width="3.5" height="2.2" fill="#211D1A" stroke="#F2E8D8" strokeWidth="0.08" opacity="0.75" />
        <text x="9.45" y={sy(-29.0)} textAnchor="middle" fill="#F2E8D8" fontSize="0.6" fontFamily="monospace">
          WC (E)
        </text>

        {/* 40 Outlets + 5 Vacant Units */}
        {floorplan.units.map((u) => {
          const ux = u.position[0];
          const uz = u.position[2];
          const uw = u.size[0];
          const ud = u.size[2];
          const isSelected = selectedUnitId === u.unitId;
          const isVacant = u.kind === "vacant";
          const matchesFilter = !filterUnitIds || filterUnitIds.has(u.unitId);

          const label = isVacant
            ? `${u.unitId} ${vacantByUnit.get(u.unitId)?.title ?? "Leasing"}`
            : `${u.unitId} ${outletByUnit.get(u.unitId)?.name ?? ""}`;

          return (
            <g
              key={u.unitId}
              role={onSelectUnit ? "button" : undefined}
              tabIndex={onSelectUnit ? 0 : undefined}
              aria-label={label}
              onClick={() => onSelectUnit?.(u.unitId)}
              onKeyDown={(e) => {
                if (onSelectUnit && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSelectUnit(u.unitId);
                }
              }}
              className={onSelectUnit ? "cursor-pointer outline-none" : undefined}
              opacity={matchesFilter ? 1 : 0.25}
            >
              <rect
                x={ux - uw / 2}
                y={sy(uz) - ud / 2}
                width={uw}
                height={ud}
                rx="0.12"
                fill={
                  isSelected
                    ? "#E6AB3C"
                    : isVacant
                      ? "#4F4028"
                      : "#761E1A"
                }
                stroke={isSelected ? "#FFFFFF" : isVacant ? "#E6AB3C" : "#C45C43"}
                strokeWidth={isSelected ? "0.2" : "0.09"}
              />
              <text
                x={ux}
                y={sy(uz) + 0.22}
                textAnchor="middle"
                fill={isSelected ? "#211D1A" : "#F2E8D8"}
                fontSize="0.58"
                fontWeight="bold"
                fontFamily="monospace"
              >
                {u.unitId}
              </text>
            </g>
          );
        })}

        {/* Walkable Corridor Route Polyline */}
        {routePoints && (
          <polyline
            points={routePoints}
            fill="none"
            stroke="#E6AB3C"
            strokeWidth="0.34"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="0.55 0.35"
          />
        )}

        {/* Facility & Entrance Markers */}
        {showFacilities &&
          arch.entrances.map((ent) => (
            <g key={ent.id}>
              <circle cx={ent.position[0]} cy={sy(ent.position[2])} r="0.46" fill="#E6AB3C" />
              <text
                x={ent.position[0]}
                y={sy(ent.position[2]) + 0.16}
                textAnchor="middle"
                fill="#211D1A"
                fontSize="0.42"
                fontWeight="bold"
                fontFamily="monospace"
              >
                IN
              </text>
            </g>
          ))}
      </svg>

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2E8D8]/12 pt-2.5 font-mono text-[10px] text-[#F2E8D8]/75">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#761E1A] ring-1 ring-[#C45C43]" /> Culinary Outlet (A01–A40)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#4F4028] ring-1 ring-[#E6AB3C]" /> Vacant Leasing Unit (V01–V05)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#5C3B31]" /> 250 Dining Seats
            </span>
          </div>
          <span>Conceptual 24m × 37m layout</span>
        </div>
      )}
    </div>
  );
}
