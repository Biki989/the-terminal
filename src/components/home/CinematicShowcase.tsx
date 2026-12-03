"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Film } from "lucide-react";
import { useTerminalStore } from "@/stores/useTerminalStore";

interface SequenceItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  mp4: string;
  mobileMp4: string;
  poster: string;
  fallbackStill: string;
}

const SEQUENCES: SequenceItem[] = [
  {
    id: "arrival",
    code: "SEQ A",
    title: "Architectural Arrival",
    subtitle: "Frontal orthographic elevation curving slowly into golden-hour three-quarter perspective.",
    mp4: "/media/cinematic/arrival.mp4",
    mobileMp4: "/media/cinematic/arrival-mobile.mp4",
    poster: "/media/posters/arrival.jpg",
    fallbackStill: "/media/architecture/pavilion-daylight.png",
  },
  {
    id: "enter",
    code: "SEQ B",
    title: "Enter The Terminal",
    subtitle: "Grand Bay-3 timber doors open as the camera enters the 40-outlet terrazzo concourse.",
    mp4: "/media/cinematic/enter.mp4",
    mobileMp4: "/media/cinematic/enter-mobile.mp4",
    poster: "/media/posters/enter.jpg",
    fallbackStill: "/media/lifestyle/night-dining-atrium.png",
  },
  {
    id: "evening",
    code: "SEQ C",
    title: "Evening Atmosphere",
    subtitle: "Dusk settles across the five terracotta gables while carriage lanterns and counters ignite.",
    mp4: "/media/cinematic/evening.mp4",
    mobileMp4: "/media/cinematic/evening-mobile.mp4",
    poster: "/media/posters/evening.jpg",
    fallbackStill: "/media/architecture/pavilion-twilight.png",
  },
];

export function CinematicShowcase() {
  const [activeId, setActiveId] = useState<string>("arrival");
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [videoMissing, setVideoMissing] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useTerminalStore((s) => s.reducedMotion);

  const active = SEQUENCES.find((s) => s.id === activeId) ?? SEQUENCES[0];

  // Play video only when visible in viewport to prevent offscreen mobile video decode lag
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        const v = videoRef.current;
        if (!v) return;
        if (!entry.isIntersecting) {
          v.pause();
        } else if (!paused && !reducedMotion) {
          v.play().catch(() => {});
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [paused, reducedMotion]);

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="cinematic-heading"
      className="bg-[#40100F] py-12 text-[#F2E8D8] sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Editorial lead + tabs (below video on mobile, left column on desktop) */}
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-5">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E6AB3C]">
              <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Single-Model Architectural Cinematography
            </p>
            <h2 id="cinematic-heading" className="mt-2.5 text-2xl font-bold tracking-tight sm:text-4xl">
              From dawn arrival to midnight atrium.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F2E8D8]/80 sm:text-base">
              Rendered directly from the same procedural Blender model powering the interactive 3D showcase. Tap sequences below to inspect key moments.
            </p>

            {/* Horizontal scrollable pills on phone, vertical stack on desktop */}
            <div
              className="no-scrollbar mt-5 flex gap-2.5 overflow-x-auto pb-1 lg:mt-6 lg:block lg:space-y-2.5 lg:overflow-visible"
              role="tablist"
              aria-label="Cinematic Architectural Sequences"
            >
              {SEQUENCES.map((seq) => {
                const selected = seq.id === active.id;
                return (
                  <button
                    key={seq.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveId(seq.id);
                      setPaused(false);
                    }}
                    className={`w-[72vw] max-w-[260px] shrink-0 cursor-pointer rounded-xl border p-3.5 text-left transition duration-150 active:scale-[0.98] lg:w-full lg:max-w-none lg:p-4 ${
                      selected
                        ? "border-[#E6AB3C] bg-[#761E1A] shadow-md"
                        : "border-[#F2E8D8]/14 bg-[#2A0B0A]/65 hover:border-[#E6AB3C]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E6AB3C]">
                        {seq.code}
                      </span>
                      {selected && (
                        <span className="rounded-full bg-[#E6AB3C]/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#E6AB3C]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold sm:text-base">{seq.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F2E8D8]/75">
                      {seq.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Video stage first on mobile */}
          <div className="order-1 min-w-0 lg:order-2 lg:col-span-7">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#E6AB3C]/30 bg-[#211D1A] shadow-2xl">
              {reducedMotion || videoMissing[active.id] ? (
                <img
                  src={videoMissing[active.id] ? active.fallbackStill : active.poster}
                  alt={active.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <video
                  ref={videoRef}
                  key={active.id}
                  autoPlay={inView && !paused}
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster={active.poster}
                  onError={() => setVideoMissing((m) => ({ ...m, [active.id]: true }))}
                  className="h-full w-full object-cover"
                >
                  <source src={active.mp4} type="video/mp4" media="(min-width: 768px)" />
                  <source src={active.mobileMp4} type="video/mp4" />
                </video>
              )}

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#211D1A]/92 via-[#211D1A]/50 to-transparent px-4 py-3">
                <div className="min-w-0 pr-2">
                  <span className="block truncate font-mono text-[10px] uppercase tracking-[0.2em] text-[#E6AB3C]">
                    {active.code} · BLENDER 5.3 ARCHITECTURAL STUDY
                  </span>
                  <p className="truncate text-sm font-medium text-[#F2E8D8]">{active.title}</p>
                </div>
                {!reducedMotion && !videoMissing[active.id] && (
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={paused ? "Play cinematic video" : "Pause cinematic video"}
                    className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E6AB3C]/60 bg-[#211D1A]/85 px-3 font-mono text-xs text-[#E6AB3C] transition hover:bg-[#E6AB3C] hover:text-[#211D1A] active:scale-95"
                  >
                    {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
