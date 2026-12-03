"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";

interface SpatialStudy {
  id: string;
  code: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  cta: string;
}

const SPATIAL_STUDIES: SpatialStudy[] = [
  {
    id: "vault",
    code: "01",
    tag: "Grand Atrium",
    title: "Vaulted Ice-Silver Colonade",
    subtitle:
      "Brushed silver ribbed arches meet fluted deep aubergine marble piers beneath pale lavender skylights and marigold dome pendants.",
    image: "/media/architecture/terminal-aubergine-atrium.jpg",
    href: "/explore?mode=cutaway",
    cta: "Open 3D Concourse",
  },
  {
    id: "lounge",
    code: "02",
    tag: "Midnight Espresso",
    title: "Late-Night Stone & Brass Bar",
    subtitle:
      "Honed plum-stone counters, brushed espresso towers, and warm marigold amber pendant glow open smoothly round the clock.",
    image: "/media/lifestyle/terminal-night-lounge.jpg",
    href: "/outlets",
    cta: "Explore 40 Kitchens",
  },
  {
    id: "hearth",
    code: "03",
    tag: "Wood-Fired Kitchens",
    title: "Charcoal Hearth & Fine Plates",
    subtitle:
      "Smoky artisanal grills, blistered wood-fired sourdough, hand-folded dumplings, and single-estate Assam chai studios under one roof.",
    image: "/media/food/grill-feast.png",
    href: "/outlets/kamrup-brass-kitchen",
    cta: "Discover Originals",
  },
];

export function CinematicShowcase() {
  const [activeId, setActiveId] = useState<string>("vault");
  const active = SPATIAL_STUDIES.find((s) => s.id === activeId) ?? SPATIAL_STUDIES[0];

  return (
    <section
      aria-labelledby="cinematic-heading"
      className="bg-[#120919] py-16 text-[#EEF2F8] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Editorial lead + tabs (below media on mobile, left column on desktop) */}
          <div className="order-2 min-w-0 lg:order-1 lg:col-span-5">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-[#DFD5F2]">
              <Sparkles className="h-3.5 w-3.5 text-[#F2A72C]" aria-hidden="true" />
              Spatial Materiality · Three Atmospheres
            </p>
            <h2
              id="cinematic-heading"
              className="mt-2.5 font-serif text-3xl leading-[1.02] tracking-tight text-[#EEF2F8] sm:text-5xl"
            >
              Crafted in brushed silver,{" "}
              <span className="italic text-[#DFD5F2]">velvet plum & amber.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#AAB6CA] sm:text-base">
              Three distinct spatial registers move visitors smoothly from vaulted gallery arrivals into intimate late-night counters.
            </p>

            {/* Mobile horizontal swipe selector, desktop vertical cards */}
            <div
              className="no-scrollbar mt-5 flex gap-2.5 overflow-x-auto pb-1 lg:mt-7 lg:block lg:space-y-3 lg:overflow-visible"
              role="tablist"
              aria-label="Spatial Atmosphere Studies"
            >
              {SPATIAL_STUDIES.map((study) => {
                const selected = study.id === active.id;
                return (
                  <button
                    key={study.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(study.id)}
                    className={`w-[74vw] max-w-[270px] shrink-0 cursor-pointer rounded-2xl border p-4 text-left transition duration-150 active:scale-[0.98] lg:w-full lg:max-w-none ${
                      selected
                        ? "border-[#F2A72C] bg-[#231431] shadow-[0_12px_32px_rgba(8,2,14,0.6)]"
                        : "border-[#EEF2F8]/10 bg-[#190E23] hover:border-[#DFD5F2]/35"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2A72C]">
                        {study.code} · {study.tag}
                      </span>
                      {selected && (
                        <span className="rounded-full bg-[#DFD5F2]/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DFD5F2]">
                          Viewing
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#EEF2F8] sm:text-base">
                      {study.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#AAB6CA]">
                      {study.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Large Editorial Photographic Frame */}
          <div className="order-1 min-w-0 lg:order-2 lg:col-span-7">
            <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EEF2F8]/15 bg-[#1B0F26] shadow-2xl sm:aspect-video">
              <img
                key={active.image}
                src={active.image}
                alt={active.title}
                loading="lazy"
                className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-white/10 transition duration-500 group-hover:scale-[1.03]"
              />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#120919]/95 via-[#120919]/55 to-transparent p-4 sm:p-6">
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#F2A72C]">
                    CHAPTER {active.code} · {active.tag}
                  </span>
                  <p className="mt-0.5 truncate font-serif text-xl text-[#EEF2F8] sm:text-2xl">
                    {active.title}
                  </p>
                </div>

                <Link
                  href={active.href}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#F2A72C] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#140A1C] transition hover:bg-[#ffba47] active:scale-95 sm:px-4 sm:text-[11px]"
                >
                  <span className="hidden sm:inline">{active.cta}</span>
                  <span className="sm:hidden">Explore</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
