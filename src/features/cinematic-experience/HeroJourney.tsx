"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Compass, RotateCcw, Box, Play, Pause, MapPin } from "lucide-react";
import { BlueprintOverlay } from "./BlueprintOverlay";
import { evaluateJourneyState, JOURNEY_PHASES } from "./JourneyTimeline";
import { useTerminalStore } from "@/stores/useTerminalStore";

const TerminalCanvas = dynamic(
  () => import("./TerminalCanvas").then((mod) => mod.TerminalCanvas),
  {
    ssr: false,
    loading: () => (
      <img
        src="/media/architecture/pavilion-twilight.png"
        alt="THE TERMINAL Heritage Pavilion loading preview"
        className="h-full w-full object-contain opacity-90"
      />
    ),
  }
);

declare global {
  interface Window {
    __TERMINAL_DEBUG__?: {
      setProgress: (progress: number) => void;
      getProgress: () => number;
      getPhase: () => number;
    };
  }
}

export function HeroJourney() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<number>(0);
  const introTweenRef = useRef<gsap.core.Tween | null>(null);

  const [svgDraw, setSvgDraw] = useState(0.25);
  const [svgOpacity, setSvgOpacity] = useState(1);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [orbitResetToken, setOrbitResetToken] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [autoPreviewPlaying, setAutoPreviewPlaying] = useState(false);

  const handleWebglError = useCallback(() => setWebglOk(false), []);
  const handleModelReady = useCallback(() => setModelReady(true), []);

  const sceneMode = useTerminalStore((s) => s.sceneMode);
  const setSceneMode = useTerminalStore((s) => s.setSceneMode);
  const reducedMotion = useTerminalStore((s) => s.reducedMotion);

  // Detect viewport size & WebGL capability without synchronous setState in effect body
  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 1024);
    const raf = requestAnimationFrame(() => {
      checkViewport();
      try {
        const testCanvas = document.createElement("canvas");
        const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
        if (!gl) setWebglOk(false);
      } catch {
        setWebglOk(false);
      }
    });
    window.addEventListener("resize", checkViewport);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", checkViewport);
    };
  }, []);

  // Deterministic state sync helper
  const syncOverlayForProgress = (p: number) => {
    journeyRef.current = p;
    const ev = evaluateJourneyState(p, isMobile);
    setSvgDraw(ev.svgDraw);
    setSvgOpacity(ev.svgOpacity);
    setPhaseIdx(ev.phaseIndex);
  };

  // GSAP ScrollTrigger + initial Phase A stroke intro
  useEffect(() => {
    if (reducedMotion) {
      const raf = requestAnimationFrame(() => syncOverlayForProgress(0.55));
      return () => cancelAnimationFrame(raf);
    }

    gsap.registerPlugin(ScrollTrigger);

    // Check URL debug param in dev/test only
    const params = new URLSearchParams(window.location.search);
    const paramProgress = params.get("progress");
    const rafParam =
      paramProgress !== null && !Number.isNaN(Number(paramProgress))
        ? requestAnimationFrame(() => syncOverlayForProgress(Number(paramProgress)))
        : 0;

    const ctx = gsap.context(() => {
      // Gentle initial line-drawing reveal on load when at top of page
      if (window.scrollY < 40 && paramProgress === null) {
        const intro = { v: 0 };
        introTweenRef.current = gsap.to(intro, {
          v: 0.14,
          duration: 1.5,
          ease: "power2.out",
          onUpdate: () => {
            if (window.scrollY < 40) syncOverlayForProgress(intro.v);
          },
        });
      }

      const stProxy = { p: 0 };
      gsap.to(stProxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            introTweenRef.current?.kill();
            if (useTerminalStore.getState().sceneMode === "FREE_INSPECTION") return;
            syncOverlayForProgress(self.progress);
          },
        },
      });
    }, sectionRef);

    if (process.env.NODE_ENV !== "production") {
      window.__TERMINAL_DEBUG__ = {
        setProgress: (val: number) => {
          introTweenRef.current?.kill();
          syncOverlayForProgress(val);
        },
        getProgress: () => journeyRef.current,
        getPhase: () => evaluateJourneyState(journeyRef.current, isMobile).phaseIndex,
      };
    }

    return () => {
      if (rafParam) cancelAnimationFrame(rafParam);
      ctx.revert();
      if (process.env.NODE_ENV !== "production") {
        delete window.__TERMINAL_DEBUG__;
      }
    };
  }, [reducedMotion, isMobile]);

  // Optional automated tour toggle (useful for hands-free presentation)
  useEffect(() => {
    if (!autoPreviewPlaying || reducedMotion || sceneMode === "FREE_INSPECTION") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = journeyRef.current + dt * 0.085;
      if (next >= 1) {
        syncOverlayForProgress(1);
        setAutoPreviewPlaying(false);
        return;
      }
      syncOverlayForProgress(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPreviewPlaying, reducedMotion, sceneMode]);

  const activePhase = JOURNEY_PHASES[phaseIdx] ?? JOURNEY_PHASES[0];

  const enterFreeInspection = () => {
    setAutoPreviewPlaying(false);
    syncOverlayForProgress(0.55);
    setSceneMode("FREE_INSPECTION");
  };

  const exitFreeInspection = () => {
    setSceneMode("SCROLL_GUIDED");
    syncOverlayForProgress(journeyRef.current);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="From Lines to Life Architectural Hero"
      className={`relative bg-[#761E1A] text-[#F2E8D8] ${
        reducedMotion ? "min-h-[88dvh]" : "min-h-[420vh]"
      }`}
    >
      <div className="sticky top-16 flex min-h-[calc(100dvh-4rem)] flex-col justify-between overflow-hidden px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {/* Subtle heritage frame lines */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#E6AB3C]/25" />

        <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Editorial Column (5 cols on desktop) */}
          <div className="relative z-20 flex min-w-0 flex-col justify-center lg:col-span-5">
            <div className="inline-flex w-fit max-w-full items-center gap-2 border border-[#E6AB3C]/40 bg-[#40100F]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6AB3C] sm:text-[11px] sm:tracking-[0.22em]">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              Guwahati Station Heritage Concept · 24×7
            </div>

            <h1 className="mt-5 text-4xl font-bold leading-[1.02] tracking-tight text-[#F2E8D8] sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
              The journey
              <br />
              <span className="font-serif italic font-normal text-[#E6AB3C]">starts here.</span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#F2E8D8]/86 sm:text-lg">
              A destination for food, retail, and unforgettable moments, inspired by the journeys that bring us together.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/outlets"
                className="inline-flex min-h-[46px] items-center gap-2 bg-[#E6AB3C] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211D1A] transition hover:bg-[#f1bd59]"
              >
                Explore Outlets
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/visit"
                className="inline-flex min-h-[46px] items-center gap-2 border border-[#F2E8D8]/40 bg-[#40100F]/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F2E8D8] transition hover:border-[#E6AB3C] hover:text-[#E6AB3C]"
              >
                Plan Your Visit
              </Link>
            </div>

            {/* 3D Interactive Mode & Tour Controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#F2E8D8]/15 pt-5">
              {sceneMode !== "FREE_INSPECTION" ? (
                <button
                  type="button"
                  onClick={enterFreeInspection}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#E6AB3C]/65 bg-[#40100F] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] transition hover:bg-[#E6AB3C] hover:text-[#211D1A]"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  Explore in 3D
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOrbitResetToken((t) => t + 1)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border border-[#F2E8D8]/35 bg-[#40100F] px-3.5 py-2 font-mono text-xs uppercase text-[#F2E8D8] hover:border-[#E6AB3C]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset View
                  </button>
                  <button
                    type="button"
                    onClick={exitFreeInspection}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 bg-[#E6AB3C] px-3.5 py-2 font-mono text-xs font-bold uppercase text-[#211D1A]"
                  >
                    Return to Journey
                  </button>
                </>
              )}

              {!reducedMotion && sceneMode !== "FREE_INSPECTION" && (
                <button
                  type="button"
                  onClick={() => {
                    if (!autoPreviewPlaying && journeyRef.current >= 0.98) {
                      syncOverlayForProgress(0);
                    }
                    setAutoPreviewPlaying((v) => !v);
                  }}
                  aria-label={autoPreviewPlaying ? "Pause automated architectural transformation" : "Auto-play From Lines to Life sequence"}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border border-[#F2E8D8]/25 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#F2E8D8]/85 transition hover:border-[#E6AB3C] hover:text-[#E6AB3C]"
                >
                  {autoPreviewPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                  {autoPreviewPlaying ? "Pause Reveal" : "Play Reveal"}
                </button>
              )}
            </div>

            {/* Phase C–G contextual callout */}
            <div className="mt-5 border-l-2 border-[#E6AB3C] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E6AB3C]">
                {activePhase.code} · {activePhase.label} — FROM LINES TO LIFE
              </p>
              <p className="mt-1 text-sm font-medium text-[#F2E8D8]">{activePhase.headline}</p>
              <p className="mt-0.5 text-xs text-[#F2E8D8]/75">{activePhase.caption}</p>
            </div>

            {phaseIdx === 6 && (
              <div className="mt-4">
                <Link
                  href="/explore"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#E6AB3C] bg-[#211D1A] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#E6AB3C] transition hover:bg-[#E6AB3C] hover:text-[#211D1A]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Open Full 3D Terminal Explorer
                </Link>
              </div>
            )}
          </div>

          {/* Right Sculptural Architecture Stage (7 cols on desktop, full width below on mobile) */}
          <div className="relative flex min-w-0 flex-col items-center justify-center lg:col-span-7 lg:-mr-8 xl:-mr-12">
            <div
              data-model-ready={modelReady ? "true" : "false"}
              className="relative aspect-[1000/560] w-full overflow-hidden border border-[#F2E8D8]/12 bg-[#761E1A] shadow-2xl"
            >
              {/* Base poster fallback so the stage is never blank */}
              {!webglOk && (
                <img
                  src="/media/architecture/pavilion-twilight.png"
                  alt="THE TERMINAL Heritage Architectural Pavilion"
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}

              {/* Real-Time Blender-to-GLB Three.js Scene */}
              {webglOk && (
                <div className="absolute inset-0">
                  <TerminalCanvas
                    journeyRef={journeyRef}
                    sceneMode={sceneMode}
                    isMobile={isMobile}
                    orbitResetToken={orbitResetToken}
                    onWebglError={handleWebglError}
                    onModelReady={handleModelReady}
                  />
                </div>
              )}

              {/* Pixel-Matched SVG Elevation Overlay stays visible until 3D model is ready, never leaving a blank hero */}
              <BlueprintOverlay
                drawProgress={reducedMotion ? 1 : svgDraw}
                opacity={
                  sceneMode === "FREE_INSPECTION"
                    ? 0
                    : !modelReady
                      ? 0.92
                      : reducedMotion
                        ? 0.12
                        : svgOpacity
                }
              />

              {/* Interactive Instruction Chip during Free Inspection */}
              {sceneMode === "FREE_INSPECTION" && (
                <div className="pointer-events-none absolute bottom-3 left-3 z-20 border border-[#E6AB3C]/45 bg-[#211D1A]/85 px-3 py-1.5 font-mono text-[11px] text-[#E6AB3C] backdrop-blur-sm">
                  Drag to orbit · Scroll to zoom · Tap + markers to inspect architecture
                </div>
              )}
            </div>

            {/* Interactive Journey Scrubber Pills (allows jumping to any phase A-G with keyboard/click!) */}
            <div
              role="group"
              aria-label="Architectural transformation stages"
              className="mt-3 flex w-full items-center gap-1 overflow-x-auto border border-[#F2E8D8]/12 bg-[#40100F]/75 p-1.5"
            >
              {JOURNEY_PHASES.map((phase) => {
                const isActive = phaseIdx === phase.index && sceneMode !== "FREE_INSPECTION";
                const targetP = [0.12, 0.25, 0.40, 0.56, 0.72, 0.85, 0.98][phase.index];
                return (
                  <button
                    key={phase.code}
                    type="button"
                    onClick={() => {
                      introTweenRef.current?.kill();
                      setAutoPreviewPlaying(false);
                      setSceneMode("SCROLL_GUIDED");
                      syncOverlayForProgress(targetP);
                    }}
                    className={`min-h-[36px] shrink-0 flex-1 cursor-pointer whitespace-nowrap px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition sm:text-[11px] ${
                      isActive
                        ? "bg-[#E6AB3C] font-bold text-[#211D1A]"
                        : "text-[#F2E8D8]/70 hover:bg-[#761E1A] hover:text-[#F2E8D8]"
                    }`}
                  >
                    <span className="hidden xl:inline">{phase.code} </span>
                    {phase.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
