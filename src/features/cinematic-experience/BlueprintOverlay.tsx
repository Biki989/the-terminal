"use client";

import { useMemo } from "react";
import arch from "@/data/architecture.json";

interface BlueprintOverlayProps {
  drawProgress: number; // 0..1
  opacity: number; // 0..1
}

const SCALE = 31.5;
const CX = 500.0;
const GROUND_Y = 446.0;

const sx = (wx: number) => CX + wx * SCALE;
const sy = (wy: number) => GROUND_Y - wy * SCALE;

function strokeDashStyle(localProgress: number, len = 1200) {
  const clamped = Math.max(0, Math.min(1, localProgress));
  return {
    strokeDasharray: len,
    strokeDashoffset: len * (1 - clamped),
  };
}

function subProgress(globalDraw: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (globalDraw - start) / (end - start)));
}

export function BlueprintOverlay({ drawProgress, opacity }: BlueprintOverlayProps) {
  const pav = arch.pavilion;

  const tileLines = useMemo(() => {
    const rxL = sx(-pav.mainRoofRidgeWidth / 2);
    const rxR = sx(pav.mainRoofRidgeWidth / 2);
    const exL = sx(-pav.mainRoofEavesWidth / 2);
    const exR = sx(pav.mainRoofEavesWidth / 2);
    const ryT = sy(pav.mainRoofRidgeY);
    const eyB = sy(pav.mainRoofEavesY);
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const courses = 13;
    for (let r = 1; r < courses; r++) {
      const t = r / courses;
      const yCurr = ryT + t * (eyB - ryT);
      const yPrev = ryT + ((r - 1) / courses) * (eyB - ryT);
      const xl = rxL + t * (exL - rxL);
      const xr = rxR + t * (exR - rxR);
      lines.push({ x1: xl, y1: yCurr, x2: xr, y2: yCurr });
      const tileW = 18;
      const offset = r % 2 === 1 ? tileW / 2 : 0;
      for (let x = xl + offset + 10; x < xr - 8; x += tileW) {
        lines.push({ x1: x, y1: yPrev, x2: x, y2: yCurr });
      }
    }
    return lines;
  }, [pav]);

  const flutingX = useMemo(() => {
    const start = sx(-12.75) + 10;
    const end = sx(12.75) - 8;
    const arr: number[] = [];
    for (let x = start; x < end; x += 11) arr.push(x);
    return arr;
  }, []);

  if (opacity <= 0.01) return null;

  const pPlinth = subProgress(drawProgress, 0.0, 0.36);
  const pCols = subProgress(drawProgress, 0.14, 0.54);
  const pGables = subProgress(drawProgress, 0.28, 0.72);
  const pRoof = subProgress(drawProgress, 0.42, 0.88);
  const pDetails = subProgress(drawProgress, 0.62, 1.0);

  const rxL = sx(-pav.mainRoofRidgeWidth / 2);
  const rxR = sx(pav.mainRoofRidgeWidth / 2);
  const exL = sx(-pav.mainRoofEavesWidth / 2);
  const exR = sx(pav.mainRoofEavesWidth / 2);
  const sfxL = sx(-pav.mainRoofSoffitWidth / 2);
  const sfxR = sx(pav.mainRoofSoffitWidth / 2);
  const ryT = sy(pav.mainRoofRidgeY);
  const eyB = sy(pav.mainRoofEavesY);
  const sfY1 = sy(pav.mainRoofEavesY - 0.16);
  const sfY2 = sy(pav.mainRoofEavesY - 0.42);
  const gyBase = sy(pav.bayTopY);
  const gyPeak = sy(pav.gablePeakY);
  const gyFin = sy(pav.gableFinialTopY);
  const wyTop = gyBase + 5;
  const wyBot = sy(pav.bayBottomY);
  const pyT = sy(pav.plinthHeight);
  const pyM = sy(pav.plinthHeight * 0.35);
  const pyB = sy(0);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-150"
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1000 560"
        className="h-full w-full text-[#D96952]"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Heritage & Railway subtle frame bands */}
        <g id="heritage-pattern" opacity={Math.max(0.32, pDetails * 0.65)}>
          <line x1="0" y1="6" x2="1000" y2="6" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 5" />
          <line x1="0" y1="554" x2="1000" y2="554" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 5" />
          {Array.from({ length: 20 }, (_, i) => {
            const cx = i * 50 + 25;
            return (
              <g key={`gm-${i}`} fill="currentColor" opacity="0.52">
                <rect x={cx - 5} y="14" width="10" height="4" />
                <rect x={cx - 14} y="18" width="7" height="4" />
                <rect x={cx + 7} y="18" width="7" height="4" />
                <rect x={cx - 5} y="538" width="10" height="4" />
                <rect x={cx - 14} y="534" width="7" height="4" />
                <rect x={cx + 7} y="534" width="7" height="4" />
              </g>
            );
          })}
        </g>

        <g id="railway-pattern" opacity={Math.max(0.38, pDetails * 0.7)}>
          {[42, 514].map((ry) => (
            <g key={`rw-${ry}`}>
              <line x1="0" y1={ry - 4.5} x2="1000" y2={ry - 4.5} stroke="currentColor" strokeWidth="1.4" />
              <line x1="0" y1={ry + 4.5} x2="1000" y2={ry + 4.5} stroke="currentColor" strokeWidth="1.4" />
              {Array.from({ length: 55 }, (_, i) => (
                <line
                  key={`sl-${ry}-${i}`}
                  x1={10 + i * 18}
                  y1={ry - 8.5}
                  x2={10 + i * 18}
                  y2={ry + 8.5}
                  stroke="currentColor"
                  strokeWidth="1.9"
                />
              ))}
            </g>
          ))}
        </g>

        {/* Faint drafting construction lines so progress=0.00 frames an authentic architectural plate */}
        <g id="drafting-guides" opacity={0.28}>
          <polygon points={`${rxL},${ryT} ${rxR},${ryT} ${exR},${eyB} ${exL},${eyB}`} stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 4" />
          <rect x={sx(-12.75)} y={pyT} width={25.5 * SCALE} height={pyB - pyT} stroke="currentColor" strokeWidth="0.9" />
          {pav.bayCentersX.map((bx, i) => {
            const gl = sx(bx - pav.bayFrameWidth / 2 - 0.16);
            const gr = sx(bx + pav.bayFrameWidth / 2 + 0.16);
            const gc = sx(bx);
            return (
              <g key={`dg-${i}`}>
                <polygon points={`${gl},${gyBase} ${gc},${gyPeak} ${gr},${gyBase}`} stroke="currentColor" strokeWidth="0.85" />
                <rect x={sx(bx - pav.bayFrameWidth / 2)} y={wyTop + 2} width={pav.bayFrameWidth * SCALE} height={wyBot - wyTop - 6} stroke="currentColor" strokeWidth="0.85" />
              </g>
            );
          })}
          <line x1="0" y1={pyB + 26} x2="1000" y2={pyB + 26} stroke="currentColor" strokeWidth="0.9" />
        </g>

        {/* Main Roof + Tiles */}
        <g id="main-roof">
          <polygon
            points={`${rxL},${ryT} ${rxR},${ryT} ${exR},${eyB} ${exL},${eyB}`}
            stroke="currentColor"
            strokeWidth="1.8"
            style={strokeDashStyle(pRoof, 1800)}
          />
          <line x1={sfxL} y1={sfY1} x2={sfxR} y2={sfY1} stroke="currentColor" strokeWidth="1.6" style={strokeDashStyle(pRoof, 1000)} />
          <line x1={sfxL + 8} y1={sfY2} x2={sfxR - 8} y2={sfY2} stroke="currentColor" strokeWidth="1.2" style={strokeDashStyle(pRoof, 1000)} />
          <rect
            x={sx(-12.0)}
            y={sfY2}
            width={24.0 * SCALE}
            height={sy(pav.plinthHeight) - sfY2}
            stroke="currentColor"
            strokeWidth="1.4"
            style={strokeDashStyle(pCols, 2400)}
          />
        </g>

        <g id="roof-tiles" opacity={pRoof * 0.72}>
          {tileLines.map((l, idx) => (
            <line key={`rt-${idx}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="currentColor" strokeWidth="0.85" />
          ))}
        </g>

        {/* Plinth & Stairs */}
        <g id="plinth">
          <rect
            x={sx(-12.75)}
            y={pyT}
            width={25.5 * SCALE}
            height={pyM - pyT}
            stroke="currentColor"
            strokeWidth="1.4"
            style={strokeDashStyle(pPlinth, 1800)}
          />
          <rect
            x={sx(-12.75) - 8}
            y={pyM}
            width={25.5 * SCALE + 16}
            height={pyB - pyM}
            stroke="currentColor"
            strokeWidth="1.4"
            style={strokeDashStyle(pPlinth, 1800)}
          />
          <g opacity={pPlinth * 0.65}>
            {flutingX.map((fx, i) => (
              <line key={`fl-${i}`} x1={fx} y1={pyT} x2={fx} y2={pyM} stroke="currentColor" strokeWidth="0.75" />
            ))}
          </g>
          {pav.bayCentersX.map((bx, i) => {
            const acx = sx(bx);
            return (
              <path
                key={`arch-${i}`}
                d={`M ${acx - 14} ${pyM} A 14 11 0 0 1 ${acx + 14} ${pyM}`}
                stroke="currentColor"
                strokeWidth="1.1"
                style={strokeDashStyle(pPlinth, 80)}
              />
            );
          })}
        </g>

        <g id="stairs">
          {[4.9, 5.55, 6.2].map((sw, idx) => (
            <rect
              key={`st-${idx}`}
              x={sx(-sw / 2)}
              y={pyB + idx * 8}
              width={sw * SCALE}
              height={8}
              fill="#761E1A"
              stroke="currentColor"
              strokeWidth="1.25"
              style={strokeDashStyle(pPlinth, 600)}
            />
          ))}
        </g>

        {/* Columns & Windows */}
        <g id="columns">
          {[-11.55, -6.54, -2.18, 2.18, 6.54, 11.55].map((px, i) => {
            const xc = sx(px);
            const hw = Math.abs(px) < 10 ? 5.5 : 4;
            return (
              <rect
                key={`col-${i}`}
                x={xc - hw}
                y={wyTop}
                width={hw * 2}
                height={wyBot - wyTop}
                stroke="currentColor"
                strokeWidth="1.25"
                style={strokeDashStyle(pCols, 400)}
              />
            );
          })}
        </g>

        <g id="windows">
          {pav.bayCentersX.map((bx, i) => {
            const oxL = sx(bx - pav.bayFrameWidth / 2);
            const oxR = sx(bx + pav.bayFrameWidth / 2);
            const ixL = sx(bx - pav.bayOpeningWidth / 2);
            const ixR = sx(bx + pav.bayOpeningWidth / 2);
            const cxb = sx(bx);
            const wt = wyTop + 6;
            const wb = wyBot - 4;
            const paneH = (wb - wt) / 4;
            const midL = (ixL + cxb) / 2;
            const midR = (cxb + ixR) / 2;
            const dropY = wt + 2.48 * paneH;

            return (
              <g key={`win-${i}`}>
                <rect x={oxL} y={wt - 4} width={oxR - oxL} height={wb - wt + 8} stroke="currentColor" strokeWidth="1.4" style={strokeDashStyle(pCols, 650)} />
                <rect x={ixL} y={wt} width={ixR - ixL} height={wb - wt} stroke="currentColor" strokeWidth="1.2" style={strokeDashStyle(pCols, 600)} />
                <line x1={cxb} y1={wt} x2={cxb} y2={wb} stroke="currentColor" strokeWidth="1.1" style={strokeDashStyle(pCols, 200)} />
                {[1, 2, 3].map((r) => (
                  <line
                    key={`tr-${i}-${r}`}
                    x1={ixL}
                    y1={wt + r * paneH}
                    x2={ixR}
                    y2={wt + r * paneH}
                    stroke="currentColor"
                    strokeWidth="1"
                    style={strokeDashStyle(pCols, 200)}
                  />
                ))}
                {[midL, midR].map((mx, j) => (
                  <path
                    key={`td-${i}-${j}`}
                    d={`M ${mx} ${dropY - 10} C ${mx + 8} ${dropY - 2}, ${mx + 7} ${dropY + 10}, ${mx} ${dropY + 11} C ${mx - 7} ${dropY + 10}, ${mx - 8} ${dropY - 2}, ${mx} ${dropY - 10} Z`}
                    stroke="#E6AB3C"
                    strokeWidth="1.1"
                    opacity={pDetails}
                  />
                ))}
              </g>
            );
          })}
        </g>

        {/* Five Front Gables */}
        <g id="front-gables">
          <line x1={sx(-11.4)} y1={gyBase} x2={sx(11.4)} y2={gyBase} stroke="currentColor" strokeWidth="1.7" style={strokeDashStyle(pGables, 800)} />
          {pav.bayCentersX.map((bx, i) => {
            const gl = sx(bx - pav.bayFrameWidth / 2 - 0.16);
            const gr = sx(bx + pav.bayFrameWidth / 2 + 0.16);
            const gc = sx(bx);
            return (
              <g key={`gb-${i}`}>
                <polygon
                  points={`${gl},${gyBase} ${gc},${gyPeak} ${gr},${gyBase}`}
                  fill="#761E1A"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  style={strokeDashStyle(pGables, 500)}
                />
                <polygon
                  points={`${gl + 10},${gyBase - 3.5} ${gc},${gyPeak + 11} ${gr - 10},${gyBase - 3.5}`}
                  stroke="currentColor"
                  strokeWidth="1.05"
                  style={strokeDashStyle(pGables, 420)}
                />
                <line x1={gc} y1={gyPeak} x2={gc} y2={gyFin + 4} stroke="currentColor" strokeWidth="1.3" opacity={pDetails} />
                <circle cx={gc} cy={gyFin} r="3.4" fill="#761E1A" stroke="#E6AB3C" strokeWidth="1.2" opacity={pDetails} />
              </g>
            );
          })}
        </g>

        {/* Side Lanterns */}
        <g id="lanterns" opacity={pDetails}>
          {[-1, 1].map((side) => {
            const lx = sx(side * pav.lanternX[1]);
            const bxWall = sx(side * 12.0);
            const lyHang = sy(pav.lanternTopY - 0.35);
            const lyBot = sy(pav.lanternBottomY);
            return (
              <g key={`lt-${side}`}>
                <line x1={bxWall} y1={sfY2 + 6} x2={lx} y2={sfY2 + 6} stroke="currentColor" strokeWidth="1.3" />
                <line x1={lx} y1={sfY2} x2={lx} y2={lyHang} stroke="currentColor" strokeWidth="1.2" />
                <polygon points={`${lx - 7},${lyHang} ${lx + 7},${lyHang} ${lx + 4.5},${lyBot} ${lx - 4.5},${lyBot}`} stroke="#E6AB3C" strokeWidth="1.3" />
              </g>
            );
          })}
        </g>

        {/* Landscaping & Road */}
        <g id="landscape" opacity={pDetails}>
          {[-1, 1].map((side) => {
            const scx = sx(side * 12.9);
            return (
              <g key={`sh-${side}`}>
                <circle cx={scx - 11} cy={pyB - 6.5} r="8.5" fill="#761E1A" stroke="currentColor" strokeWidth="1.1" />
                <circle cx={scx} cy={pyB - 8.5} r="10.5" fill="#761E1A" stroke="currentColor" strokeWidth="1.1" />
                <circle cx={scx + 11} cy={pyB - 6} r="8" fill="#761E1A" stroke="currentColor" strokeWidth="1.1" />
              </g>
            );
          })}
          <line x1="0" y1={pyB + 26} x2="1000" y2={pyB + 26} stroke="currentColor" strokeWidth="1.3" opacity="0.75" />
          <line x1="18" y1={pyB + 41} x2="982" y2={pyB + 41} stroke="currentColor" strokeWidth="1.2" strokeDasharray="48 28" opacity="0.65" />
        </g>
      </svg>
    </div>
  );
}
