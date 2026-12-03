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
  const prevPhaseRef = useRef<number>(0);
  const prevSvgStepRef = useRef<string>("");

  const [svgDraw, setSvgDraw] = useState(0.25);
  const [svgOpacity, setSvgOpacity] = useState(1);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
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

  // Pause 3D render loop when hero section is scrolled out of viewport to keep scroll 60fps
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Throttled state sync: updates continuous ref immediately, only triggers React re-renders on phase changes or coarse SVG steps
  const syncOverlayForProgress = useCallback(
    (p: number, force = false) => {
      journeyRef.current = p;
      const ev = evaluateJourneyState(p, isMobile);

      if (ev.phaseIndex !== prevPhaseRef.current || force) {
        prevPhaseRef.current = ev.phaseIndex;
        setPhaseIdx(ev.phaseIndex);
      }

      const qDraw = Math.round(ev.svgDraw * 20) / 20;
      const qOp = ev.svgOpacity <= 0.01 ? 0 : Math.round(ev.svgOpacity * 20) / 20;
      const key = `${qDraw}:${qOp}`;
      if (key !== prevSvgStepRef.current || force) {
        prevSvgStepRef.current = key;
        setSvgDraw(qDraw);
        setSvgOpacity(qOp);
      }
    },
    [isMobile]
  );

  // Desktop ScrollTrigger choreography + mobile auto-transform arrival (no 420vh scroll lock on mobile)
  useEffect(() => {
    if (reducedMotion) {
      const raf = requestAnimationFrame(() => syncOverlayForProgress(0.56, true));
      return () => cancelAnimationFrame(raf);
    }

    gsap.registerPlugin(ScrollTrigger);

    const params = new URLSearchParams(window.location.search);
    const paramProgress = params.get("progress");
    const rafParam =
      paramProgress !== null && !Number.isNaN(Number(paramProgress))
        ? requestAnimationFrame(() => syncOverlayForProgress(Number(paramProgress), true))
        : 0;

    const mm = gsap.matchMedia();

    // Intro reveal: mobile transforms into 3D three-quarter view automatically; desktop pauses ready for scroll
    if (window.scrollY < 40 && paramProgress === null) {
      const intro = { v: 0 };
      const mobileScreen = window.innerWidth < 1024;
      introTweenRef.current = gsap.to(intro, {
        v: mobileScreen ? 0.56 : 0.14,
        duration: mobileScreen ? 2.4 : 1.4,
        ease: "power2.out",
        onUpdate: () => {
          if (window.scrollY < 40 || mobileScreen) {
            syncOverlayForProgress(intro.v);
          }
        },
        onComplete: () => syncOverlayForProgress(mobileScreen ? 0.56 : 0.14, true),
      });
    }

    mm.add("(min-width: 1024px)", () => {
      const stProxy = { p: 0 };
      gsap.to(stProxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            introTweenRef.current?.kill();
            if (useTerminalStore.getState().sceneMode === "FREE_INSPECTION") return;
            syncOverlayForProgress(self.progress);
          },
        },
      });
    });

    if (process.env.NODE_ENV !== "production") {
      window.__TERMINAL_DEBUG__ = {
        setProgress: (val: number) => {
          introTweenRef.current?.kill();
          syncOverlayForProgress(val, true);
        },
        getProgress: () => journeyRef.current,
        getPhase: () => evaluateJourneyState(journeyRef.current, isMobile).phaseIndex,
      };
    }

    return () => {
      if (rafParam) cancelAnimationFrame(rafParam);
      introTweenRef.current?.kill();
      mm.revert();
      if (process.env.NODE_ENV !== "production") {
        delete window.__TERMINAL_DEBUG__;
      }
    };
  }, [reducedMotion, isMobile, syncOverlayForProgress]);

  // Optional automated tour toggle (hands-free presentation across phases A-G)
  useEffect(() => {
    if (!autoPreviewPlaying || reducedMotion || sceneMode === "FREE_INSPECTION") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = journeyRef.current + dt * 0.1;
      if (next >= 1) {
        syncOverlayForProgress(1, true);
        setAutoPreviewPlaying(false);
        return;
      }
      syncOverlayForProgress(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPreviewPlaying, reducedMotion, sceneMode, syncOverlayForProgress]);

  const activePhase = JOURNEY_PHASES[phaseIdx] ?? JOURNEY_PHASES[0];

  const enterFreeInspection = () => {
    introTweenRef.current?.kill();
    setAutoPreviewPlaying(false);
    syncOverlayForProgress(0.56, true);
    setSceneMode("FREE_INSPECTION");
  };

  const exitFreeInspection = () => {
    setSceneMode("SCROLL_GUIDED");
    syncOverlayForProgress(journeyRef.current, true);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="From Lines to Life Architectural Hero"
      className={`relative bg-[#761E1A] text-[#F2E8D8] ${
        reducedMotion ? "lg:min-h-[88dvh]" : "lg:min-h-[340vh]"
      }`}
    >
      <div className="flex flex-col justify-between px-4 pb-6 pt-3 sm:px-6 lg:sticky lg:top-16 lg:min-h-[calc(100dvh-4rem)] lg:overflow-hidden lg:px-10 lg:py-7">
        {/* Subtle heritage frame line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#E6AB3C]/25" />

        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-3.5 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-5">
          {/* Block 1: Editorial Lead (Top on mobile & top-left on desktop) */}
          <div className="relative z-20 min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end">
            <div className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-[#E6AB3C]/40 bg-[#40100F]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E6AB3C] sm:text-[11px] sm:tracking-[0.2em]">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              Guwahati Station Heritage Concept · 24×7
            </div>

            <h1 className="mt-3 text-[2.2rem] font-bold leading-[1.02] tracking-tight text-[#F2E8D8] sm:mt-4 sm:text-5xl lg:text-6xl xl:text-[4.15rem]">
              The journey{" "}
              <br className="hidden sm:inline" />
              <span className="font-serif italic font-normal text-[#E6AB3C]">starts here.</span>
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#F2E8D8]/85 sm:mt-3.5 sm:text-base lg:text-lg">
              A destination for food, retail, and unforgettable moments, inspired by the journeys that bring us together.
            </p>
          </div>

          {/* Block 2: Interactive 3D Pavilion & SVG Elevation Stage (Hero centerpiece on mobile!) */}
          <div className="relative flex min-w-0 flex-col items-center justify-center lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:-mr-6 xl:-mr-10">
            <div
              data-model-ready={modelReady ? "true" : "false"}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E6AB3C]/25 bg-gradient-to-b from-[#661915] to-[#4A110E] shadow-[0_24px_60px_rgba(24,5,4,0.5)] sm:aspect-[1000/560]"
            >
              {/* Static architectural preview fallback if WebGL is unavailable */}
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
                    active={heroInView}
                    onWebglError={handleWebglError}
                    onModelReady={handleModelReady}
                  />
                </div>
              )}

              {/* Pixel-Matched SVG Elevation Overlay until 3D solidifies */}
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

              {/* Compact Floating Status HUD inside viewport corner */}
              <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-2 rounded-full border border-[#F2E8D8]/15 bg-[#211D1A]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F2E8D8]/90 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E6AB3C]" aria-hidden="true" />
                {sceneMode === "FREE_INSPECTION"
                  ? "Interactive 3D Orbit"
                  : `${activePhase.code} · ${activePhase.label}`}
              </div>

              {/* Interactive Instruction Chip during Free Inspection */}
              {sceneMode === "FREE_INSPECTION" && (
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 rounded-xl border border-[#E6AB3C]/40 bg-[#211D1A]/85 px-3 py-1.5 text-center font-mono text-[10px] text-[#E6AB3C] backdrop-blur-md sm:right-auto sm:text-left sm:text-[11px]">
                  Drag to rotate · Pinch/scroll to zoom · Tap + hotspots
                </div>
              )}
            </div>

            {/* Interactive Stage Scrubber Pills (Thumb-friendly snap strip below stage) */}
            <div
              role="group"
              aria-label="Architectural transformation stages"
              className="no-scrollbar mt-2.5 flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#F2E8D8]/12 bg-[#40100F]/80 p-1 shadow-lg backdrop-blur-md"
            >
              {JOURNEY_PHASES.map((phase) => {
                const isActive = phaseIdx === phase.index && sceneMode !== "FREE_INSPECTION";
                const targetP = [0.12, 0.25, 0.4, 0.56, 0.72, 0.85, 0.98][phase.index];
                return (
                  <button
                    key={phase.code}
                    type="button"
                    onClick={() => {
                      introTweenRef.current?.kill();
                      setAutoPreviewPlaying(false);
                      setSceneMode("SCROLL_GUIDED");
                      syncOverlayForProgress(targetP, true);
                    }}
                    className={`min-h-[38px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition duration-150 active:scale-95 sm:text-[11px] ${
                      isActive
                        ? "bg-[#E6AB3C] font-bold text-[#211D1A] shadow-sm"
                        : "text-[#F2E8D8]/72 hover:bg-[#761E1A]/80 hover:text-[#F2E8D8]"
                    }`}
                  >
                    <span className="hidden xl:inline">{phase.code} </span>
                    {phase.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Block 3: Interactive 3D Controls, Phase Card & Primary CTAs (Under stage on phone, lower-left on desktop) */}
          <div className="relative z-20 min-w-0 space-y-4 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start">
            {/* Quick 3D Interaction Bar */}
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              {sceneMode !== "FREE_INSPECTION" ? (
                <button
                  type="button"
                  onClick={enterFreeInspection}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E6AB3C]/65 bg-[#40100F] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-[#E6AB3C] transition duration-150 hover:bg-[#E6AB3C] hover:text-[#211D1A] active:scale-[0.97]"
                >
                  <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Explore in 3D
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOrbitResetToken((t) => t + 1)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F2E8D8]/35 bg-[#40100F] px-3 py-2 font-mono text-[11px] uppercase text-[#F2E8D8] transition active:scale-[0.97] hover:border-[#E6AB3C]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Reset View
                  </button>
                  <button
                    type="button"
                    onClick={exitFreeInspection}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#E6AB3C] px-3 py-2 font-mono text-[11px] font-bold uppercase text-[#211D1A] transition active:scale-[0.97]"
                  >
                    Return to Journey
                  </button>
                </>
              )}

              {!reducedMotion && sceneMode !== "FREE_INSPECTION" && (
                <button
                  type="button"
                  onClick={() => {
                    introTweenRef.current?.kill();
                    if (!autoPreviewPlaying && journeyRef.current >= 0.96) {
                      syncOverlayForProgress(0, true);
                    }
                    setAutoPreviewPlaying((v) => !v);
                  }}
                  aria-label={autoPreviewPlaying ? "Pause automated architectural transformation" : "Auto-play From Lines to Life sequence"}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F2E8D8]/25 bg-[#40100F]/55 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-[#F2E8D8]/90 transition duration-150 hover:border-[#E6AB3C] hover:text-[#E6AB3C] active:scale-[0.97]"
                >
                  {autoPreviewPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  {autoPreviewPlaying ? "Pause Reveal" : "Play Reveal"}
                </button>
              )}
            </div>

            {/* Active Phase Narrative Card */}
            <div className="rounded-xl border border-[#F2E8D8]/12 bg-[#40100F]/75 p-3.5 backdrop-blur-sm sm:border-y-0 sm:border-r-0 sm:border-l-2 sm:border-l-[#E6AB3C] sm:rounded-none sm:bg-transparent sm:p-0 sm:pl-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E6AB3C] sm:text-[11px]">
                {activePhase.code} · {activePhase.label} — FROM LINES TO LIFE
              </p>
              <p className="mt-1 text-sm font-semibold text-[#F2E8D8]">{activePhase.headline}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#F2E8D8]/75">{activePhase.caption}</p>
            </div>

            {phaseIdx === 6 && (
              <div>
                <Link
                  href="/explore"
                  className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E6AB3C] bg-[#211D1A] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#E6AB3C] transition hover:bg-[#E6AB3C] hover:text-[#211D1A] sm:w-auto"
                >
                  <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Open Full 3D Terminal Explorer
                </Link>
              </div>
            )}

            {/* Primary & Secondary Actions */}
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/outlets"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#E6AB3C] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#211D1A] shadow-lg transition duration-150 hover:bg-[#f1bd59] active:scale-[0.97] sm:min-h-[46px] sm:gap-2 sm:px-5 sm:py-3 sm:text-xs sm:tracking-[0.14em]"
              >
                Explore Outlets
                <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/visit"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#F2E8D8]/35 bg-[#40100F]/65 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F2E8D8] transition duration-150 hover:border-[#E6AB3C] hover:text-[#E6AB3C] active:scale-[0.97] sm:min-h-[46px] sm:px-5 sm:py-3 sm:text-xs sm:tracking-[0.14em]"
              >
                Plan Your Visit
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
