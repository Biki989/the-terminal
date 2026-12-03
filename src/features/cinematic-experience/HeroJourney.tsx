"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Box, Compass, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { evaluateJourneyState, JOURNEY_PHASES } from "./JourneyTimeline";
import { useTerminalStore } from "@/stores/useTerminalStore";

const TerminalCanvas = dynamic(
  () => import("./TerminalCanvas").then((mod) => mod.TerminalCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-[#120919]">
        <img
          src="/media/architecture/terminal-aubergine-atrium.jpg"
          alt="THE TERMINAL Vaulted Aubergine Concourse"
          className="h-full w-full object-cover opacity-55"
        />
      </div>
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

  // Viewport & WebGL capability check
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

  // Pause 3D render loop completely once user scrolls down into portfolio sections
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

  // Zero-churn progress updater: only triggers React render when discrete chapter changes
  const syncProgress = useCallback(
    (p: number, force = false) => {
      journeyRef.current = p;
      const ev = evaluateJourneyState(p, isMobile);
      if (ev.phaseIndex !== prevPhaseRef.current || force) {
        prevPhaseRef.current = ev.phaseIndex;
        setPhaseIdx(ev.phaseIndex);
      }
    },
    [isMobile]
  );

  // Smooth full-bleed scroll choreography across both mobile and desktop
  useEffect(() => {
    if (reducedMotion) {
      const raf = requestAnimationFrame(() => syncProgress(0.38, true));
      return () => cancelAnimationFrame(raf);
    }

    gsap.registerPlugin(ScrollTrigger);

    const params = new URLSearchParams(window.location.search);
    const paramProgress = params.get("progress");
    const rafParam =
      paramProgress !== null && !Number.isNaN(Number(paramProgress))
        ? requestAnimationFrame(() => syncProgress(Number(paramProgress), true))
        : 0;

    if (window.scrollY < 40 && paramProgress === null) {
      const intro = { v: 0 };
      introTweenRef.current = gsap.to(intro, {
        v: 0.28,
        duration: 2.0,
        ease: "power2.out",
        onUpdate: () => {
          if (window.scrollY < 40) syncProgress(intro.v);
        },
        onComplete: () => syncProgress(0.28, true),
      });
    }

    const ctx = gsap.context(() => {
      const stProxy = { p: 0 };
      gsap.to(stProxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            introTweenRef.current?.kill();
            if (useTerminalStore.getState().sceneMode === "FREE_INSPECTION") return;
            syncProgress(self.progress);
          },
        },
      });
    }, sectionRef);

    if (process.env.NODE_ENV !== "production") {
      window.__TERMINAL_DEBUG__ = {
        setProgress: (val: number) => {
          introTweenRef.current?.kill();
          syncProgress(val, true);
        },
        getProgress: () => journeyRef.current,
        getPhase: () => evaluateJourneyState(journeyRef.current, isMobile).phaseIndex,
      };
    }

    return () => {
      if (rafParam) cancelAnimationFrame(rafParam);
      introTweenRef.current?.kill();
      ctx.revert();
      if (process.env.NODE_ENV !== "production") {
        delete window.__TERMINAL_DEBUG__;
      }
    };
  }, [reducedMotion, isMobile, syncProgress]);

  // Hands-free tour animation
  useEffect(() => {
    if (!autoPreviewPlaying || reducedMotion || sceneMode === "FREE_INSPECTION") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = journeyRef.current + dt * 0.14;
      if (next >= 1) {
        syncProgress(1, true);
        setAutoPreviewPlaying(false);
        return;
      }
      syncProgress(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPreviewPlaying, reducedMotion, sceneMode, syncProgress]);

  const activePhase = JOURNEY_PHASES[phaseIdx] ?? JOURNEY_PHASES[0];

  const enterFreeInspection = () => {
    introTweenRef.current?.kill();
    setAutoPreviewPlaying(false);
    syncProgress(0.45, true);
    setSceneMode("FREE_INSPECTION");
  };

  const exitFreeInspection = () => {
    setSceneMode("SCROLL_GUIDED");
    syncProgress(journeyRef.current, true);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="THE TERMINAL Kinetic 3D Portfolio Hero"
      className={`relative bg-[#120919] text-[#EEF2F8] ${
        reducedMotion ? "min-h-[92dvh]" : "min-h-[210vh] lg:min-h-[240vh]"
      }`}
    >
      <div className="sticky top-14 h-[calc(100dvh-3.5rem)] w-full overflow-hidden lg:top-16 lg:h-[calc(100dvh-4rem)]">
        {/* Full-bleed WebGL Stage */}
        <div data-model-ready={modelReady ? "true" : "false"} className="absolute inset-0">
          {!webglOk ? (
            <img
              src="/media/architecture/terminal-aubergine-atrium.jpg"
              alt="THE TERMINAL Vaulted Aubergine Concourse"
              className="h-full w-full object-cover opacity-80"
            />
          ) : (
            <TerminalCanvas
              journeyRef={journeyRef}
              sceneMode={sceneMode}
              isMobile={isMobile}
              orbitResetToken={orbitResetToken}
              active={heroInView}
              onWebglError={handleWebglError}
              onModelReady={handleModelReady}
            />
          )}
        </div>

        {/* Edge-to-edge editorial dark aubergine scrim for legible high-contrast serif typography */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120919] via-[#120919]/30 to-[#120919]/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120919]/88 via-[#120919]/35 to-transparent lg:w-3/5" />

        {/* Foreground Editorial Content Grid */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-24 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          {/* Top HUD Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="aubergine-glass inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3 w-3 shrink-0 text-[#F2A72C]" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFD5F2] sm:text-[11px] sm:tracking-[0.18em]">
                Guwahati <span className="hidden sm:inline">Heritage Concept </span>· 24×7 Concourse
              </span>
            </div>

            {/* Interactive Controls */}
            <div className="flex items-center gap-2">
              {sceneMode !== "FREE_INSPECTION" ? (
                <button
                  type="button"
                  onClick={enterFreeInspection}
                  className="aubergine-glass inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#EEF2F8] backdrop-blur-md transition hover:border-[#F2A72C] hover:text-[#F2A72C] active:scale-95 sm:text-[11px]"
                >
                  <Box className="h-3.5 w-3.5 text-[#F2A72C]" aria-hidden="true" />
                  <span>Explore in 3D</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOrbitResetToken((t) => t + 1)}
                    className="aubergine-glass inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase text-[#EEF2F8] backdrop-blur-md"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset View
                  </button>
                  <button
                    type="button"
                    onClick={exitFreeInspection}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#F2A72C] px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#140A1C]"
                  >
                    Exit Orbit
                  </button>
                </>
              )}

              {!reducedMotion && sceneMode !== "FREE_INSPECTION" && (
                <button
                  type="button"
                  onClick={() => {
                    introTweenRef.current?.kill();
                    if (!autoPreviewPlaying && journeyRef.current >= 0.96) {
                      syncProgress(0, true);
                    }
                    setAutoPreviewPlaying((v) => !v);
                  }}
                  aria-label={autoPreviewPlaying ? "Pause automated tour" : "Play kinetic 3D scroll sequence"}
                  className="aubergine-glass inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#DFD5F2] backdrop-blur-md transition hover:border-[#F2A72C] hover:text-[#F2A72C] active:scale-95 sm:text-[11px]"
                >
                  {autoPreviewPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5 text-[#F2A72C]" aria-hidden="true" />}
                  <span className="hidden sm:inline">{autoPreviewPlaying ? "Pause" : "Auto Tour"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Asymmetric Portfolio Headline & Chapter Controls */}
          <div className="grid items-end gap-5 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F2A72C] sm:text-xs">
                {activePhase.code} · {activePhase.label} — FROM LINES TO LIFE
              </p>

              <h1 className="mt-2 font-serif text-[3.1rem] leading-[0.94] tracking-tight text-[#EEF2F8] sm:text-7xl lg:text-[5.5rem]">
                The journey{" "}
                <br />
                <span className="italic text-[#DFD5F2]">starts here.</span>
              </h1>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#AAB6CA] sm:text-base">
                {activePhase.headline} {activePhase.caption}
              </p>

              {/* Dual Primary Actions */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href="/outlets"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#F2A72C] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#140A1C] shadow-[0_8px_30px_rgba(242,167,44,0.28)] transition hover:bg-[#ffba47] active:scale-[0.97] sm:min-h-[46px] sm:gap-2 sm:px-6 sm:text-xs sm:tracking-[0.14em]"
                >
                  Explore Outlets
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/visit"
                  className="aubergine-glass inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#EEF2F8] backdrop-blur-md transition hover:border-[#DFD5F2]/50 hover:text-[#DFD5F2] active:scale-[0.97] sm:min-h-[46px] sm:px-6 sm:text-xs sm:tracking-[0.14em]"
                >
                  Plan Your Visit
                </Link>
                {phaseIdx >= 2 && (
                  <Link
                    href="/explore"
                    className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#DFD5F2]/25 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-[#DFD5F2] transition hover:border-[#F2A72C] hover:text-[#F2A72C] sm:col-span-1 sm:w-auto"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    3D Map
                  </Link>
                )}
              </div>
            </div>

            {/* Right: Chapter Stepper Pill Rail + Scroll Guidance */}
            <div className="min-w-0 lg:col-span-5 lg:flex lg:flex-col lg:items-end lg:gap-3">
              {sceneMode === "FREE_INSPECTION" ? (
                <div className="aubergine-glass rounded-full px-4 py-2 font-mono text-[11px] text-[#F2A72C] backdrop-blur-md">
                  Drag to orbit · Pinch/scroll to zoom · Tap + beacons
                </div>
              ) : (
                <div
                  role="group"
                  aria-label="Architectural transformation stages"
                  className="aubergine-glass no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 backdrop-blur-md lg:w-auto"
                >
                  {JOURNEY_PHASES.map((phase) => {
                    const isActive = phaseIdx === phase.index;
                    const targetP = [0.1, 0.36, 0.64, 0.92][phase.index];
                    return (
                      <button
                        key={phase.code}
                        type="button"
                        onClick={() => {
                          introTweenRef.current?.kill();
                          setAutoPreviewPlaying(false);
                          syncProgress(targetP, true);
                        }}
                        className={`min-h-[36px] shrink-0 flex-1 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition duration-150 active:scale-95 sm:text-[11px] lg:flex-none ${
                          isActive
                            ? "bg-[#DFD5F2] font-bold text-[#140A1C]"
                            : "text-[#AAB6CA] hover:bg-[#231431] hover:text-[#EEF2F8]"
                        }`}
                      >
                        {phase.code} · {phase.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-[#AAB6CA]/70 lg:block">
                Scroll to sculpt · Or jump chapters above
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
