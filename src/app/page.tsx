import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Utensils, Users, Calendar, Building2, Sparkles, Compass } from "lucide-react";
import { HeroJourney } from "@/features/cinematic-experience/HeroJourney";
import { RailwayBoard } from "@/components/home/RailwayBoard";
import { CinematicShowcase } from "@/components/home/CinematicShowcase";
import { HeritageDivider } from "@/components/ui/HeritageDivider";
import { OUTLETS } from "@/data/outlets";
import { TERMINAL_EVENTS } from "@/data/events";

const CONCEPT_STATS = [
  { label: "Illustrative Outlets", value: "40+", note: "8 culinary & retail genres", icon: Utensils },
  { label: "Commons Seating", value: "250", note: "Atrium & courtyard dining", icon: Users },
  { label: "Operating Rhythm", value: "24×7", note: "Round-the-clock concourse", icon: Clock },
  { label: "Annual Cycle", value: "365", note: "Days a year destination", icon: Calendar },
];

export default function HomePage() {
  const featuredOutlets = OUTLETS.filter((o) => o.featured).slice(0, 6);
  const independentOutlets = OUTLETS.filter((o) => o.isIndependentConcept);

  return (
    <div>
      {/* 1. Full-Bleed Kinetic 3D Scroll Sculpture Hero */}
      <HeroJourney />

      {/* 2. Architectural Concept Atelier & Vault Spread (Pale Lavender Editorial Band) */}
      <section aria-labelledby="stats-heading" className="bg-[#F2EDF9] py-16 text-[#140A1C] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Editorial Manifesto + 2x2 Deep Aubergine Telemetry Cards */}
            <div className="min-w-0 lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#4C2B6B]">
                Destination Architecture · Illustrative Concept
              </p>
              <h2
                id="stats-heading"
                className="mt-2.5 font-serif text-4xl leading-[0.98] tracking-tight text-[#140A1C] sm:text-5xl lg:text-6xl"
              >
                Built around the{" "}
                <span className="italic text-[#532B78]">rhythm of arrival.</span>
              </h2>
              <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-[#3E2C50] sm:text-base">
                Inspired by the heritage lines of Guwahati Railway Station, transformed into an obsidian, ice-silver, and marigold nocturnal commons.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4">
                {CONCEPT_STATS.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-[#2D193F]/15 bg-[#170D20] p-4 text-[#EEF2F8] shadow-md transition hover:-translate-y-0.5 hover:border-[#F2A72C]/60 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[#DFD5F2]">
                        <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em]">
                          {stat.label}
                        </span>
                        <Icon className="h-4 w-4 shrink-0 text-[#F2A72C]" aria-hidden="true" />
                      </div>
                      <p className="mt-3 font-serif text-4xl tabular-nums leading-none text-[#F2A72C] sm:text-5xl">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-xs text-[#AAB6CA]">{stat.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Architectural Feature Artwork */}
            <div className="min-w-0 lg:col-span-6">
              <div className="group relative aspect-[16/11] overflow-hidden rounded-3xl border border-[#140A1C]/15 bg-[#120919] shadow-2xl">
                <img
                  src="/media/architecture/terminal-aubergine-atrium.jpg"
                  alt="THE TERMINAL vaulted ice-silver colonnade and aubergine atrium"
                  loading="lazy"
                  className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-white/10 transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#120919]/92 via-[#120919]/50 to-transparent p-5 text-[#EEF2F8]">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2A72C]">
                      Concept Plate 01 · Concourse Atrium
                    </p>
                    <p className="mt-0.5 font-serif text-xl text-[#EEF2F8]">
                      Vaulted Silver & Obsidian Promenade
                    </p>
                  </div>
                  <Link
                    href="/explore"
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#EEF2F8] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#140A1C] transition hover:bg-[#F2A72C]"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    3D Map
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Outlet Portfolio Showcase (Asymmetric Editorial Gallery) */}
      <section aria-labelledby="culinary-heading" className="bg-[#170D20] py-16 text-[#EEF2F8] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 border-b border-[#EEF2F8]/12 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#DFD5F2]">
                Outlet Showcase Portfolio · 40 Illustrative Concepts
              </p>
              <h2 id="culinary-heading" className="mt-2 font-serif text-4xl leading-[0.98] tracking-tight text-[#EEF2F8] sm:text-6xl">
                Beloved staples meet{" "}
                <span className="italic text-[#DFD5F2]">Assamese originals.</span>
              </h2>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#DFD5F2]/75 md:hidden">
                Swipe showcase →
              </span>
              <Link
                href="/outlets"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F2A72C] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#140A1C] transition hover:bg-[#ffba47] active:scale-[0.98]"
              >
                Explore All 40 Outlets
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Mobile horizontal snap gallery + Desktop asymmetric editorial mosaic */}
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:mt-10 md:grid md:grid-cols-12 md:gap-5 md:overflow-visible md:px-0">
            {featuredOutlets.map((outlet, index) => {
              const isHeroTile = index < 2;
              return (
                <Link
                  key={outlet.unitId}
                  href={`/outlets/${outlet.slug}`}
                  className={`group flex w-[78vw] max-w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#EEF2F8]/12 bg-[#21132D] transition duration-300 hover:border-[#F2A72C]/70 hover:bg-[#281736] md:w-auto md:max-w-none ${
                    isHeroTile ? "md:col-span-6" : "md:col-span-6 lg:col-span-3"
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-[#120919] ${
                      isHeroTile ? "aspect-[16/10]" : "aspect-[4/3]"
                    }`}
                  >
                    <img
                      src={outlet.thumbnail}
                      alt={`${outlet.name} — ${outlet.cuisine}`}
                      loading="lazy"
                      className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-white/10 transition duration-500 group-hover:scale-105"
                    />
                    <span className="aubergine-glass absolute left-3.5 top-3.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#F2A72C] backdrop-blur-md">
                      UNIT {outlet.unitId}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFD5F2]">
                        {outlet.cuisine}
                      </p>
                      <h3 className="mt-1.5 font-serif text-2xl leading-tight text-[#EEF2F8] transition group-hover:text-[#F2A72C] sm:text-[1.7rem]">
                        {outlet.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#AAB6CA] sm:text-sm">
                        {outlet.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EEF2F8]/10 pt-3 font-mono text-[11px] text-[#DFD5F2]">
                      <span>{outlet.zone}</span>
                      <span className="inline-flex items-center gap-1 text-[#F2A72C]">
                        Profile <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Five Original Fictional Assamese & Specialty Concepts */}
          <div className="mt-10 rounded-3xl border border-[#DFD5F2]/20 bg-[#231431] p-5 text-[#EEF2F8] shadow-xl sm:mt-12 sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#F2A72C]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Five Original Fictional Independent Studios
                </p>
                <p className="mt-1 font-serif text-2xl text-[#EEF2F8] sm:text-3xl">
                  Crafted from Upper Assam estates, bamboo hearths, and midnight roasteries.
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#EEF2F8] px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#140A1C] transition hover:bg-[#F2A72C] active:scale-[0.98]"
              >
                Locate in 3D Explorer
              </Link>
            </div>
            <div className="no-scrollbar -mx-2 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-1 md:mx-0 md:mt-6 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
              {independentOutlets.map((o) => (
                <Link
                  key={o.slug}
                  href={`/outlets/${o.slug}`}
                  className="w-[62vw] max-w-[220px] shrink-0 snap-start rounded-2xl border border-[#EEF2F8]/12 bg-[#170D20]/85 p-4 transition hover:border-[#F2A72C] md:w-auto md:max-w-none"
                >
                  <span className="font-mono text-[10px] text-[#F2A72C]">UNIT {o.unitId}</span>
                  <p className="mt-1 font-serif text-lg leading-snug text-[#EEF2F8]">{o.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-[#AAB6CA]">{o.cuisine}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HeritageDivider />

      {/* 4. Three Spatial Atmospheres Gallery */}
      <CinematicShowcase />

      <HeritageDivider />

      {/* 5. Concierge Concourse Index */}
      <RailwayBoard />

      {/* 6. Nocturnal Events & Commercial Leasing Showcase (Pale Lavender Mist Contrast) */}
      <section aria-labelledby="leasing-teaser-heading" className="bg-[#F2EDF9] py-16 text-[#140A1C] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Cultural Events Preview */}
            <div className="min-w-0 rounded-3xl border border-[#140A1C]/12 bg-[#E6DEF5] p-5 sm:p-8 lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#532B78]">
                Atrium Cultural Calendar · Illustrative
              </p>
              <h2 className="mt-2 font-serif text-3xl tracking-tight text-[#140A1C] sm:text-4xl">
                Evenings inside the concourse.
              </h2>
              <div className="mt-5 space-y-3.5">
                {TERMINAL_EVENTS.slice(0, 3).map((ev) => (
                  <Link
                    key={ev.slug}
                    href={`/events/${ev.slug}`}
                    className="block rounded-2xl border border-[#140A1C]/10 bg-[#F2EDF9]/90 p-4 transition hover:border-[#532B78]"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#532B78] sm:text-[11px]">
                      <span>{ev.category}</span>
                      <span>{ev.timeWindow}</span>
                    </div>
                    <p className="mt-1 font-serif text-xl text-[#140A1C]">{ev.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#3E2C50]">{ev.summary}</p>
                  </Link>
                ))}
              </div>
              <Link
                href="/events"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#4C2B6B] underline underline-offset-4 hover:text-[#140A1C]"
              >
                Explore Cultural Moments →
              </Link>
            </div>

            {/* Commercial Leasing Callout (Deep Aubergine Card) */}
            <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#2D193F] bg-[#170D20] p-6 text-[#EEF2F8] shadow-2xl sm:p-9 lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#F2A72C]">
                  <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Commercial Leasing Portfolio
                </p>
                <h2 id="leasing-teaser-heading" className="mt-3 font-serif text-4xl leading-[0.98] text-[#EEF2F8] sm:text-5xl">
                  The next stop{" "}
                  <br />
                  <span className="italic text-[#DFD5F2]">for your business.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#AAB6CA] sm:text-base">
                  Five architectural commercial bays (V01–V05) across the Heritage Promenade and North Commons are open for concept proposals, complete with spatial specs and PNR-style confirmation tracking.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
                <Link
                  href="/leasing"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#F2A72C] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#140A1C] transition hover:bg-[#ffba47] active:scale-[0.98]"
                >
                  Inspect Commercial Units
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#EEF2F8]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF2F8] transition hover:border-[#DFD5F2] active:scale-[0.98]"
                >
                  Architectural Story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
