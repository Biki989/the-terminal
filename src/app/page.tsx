import Link from "next/link";
import { ArrowRight, Clock, Utensils, Users, Calendar, Building2, Sparkles } from "lucide-react";
import { HeroJourney } from "@/features/cinematic-experience/HeroJourney";
import { RailwayBoard } from "@/components/home/RailwayBoard";
import { CinematicShowcase } from "@/components/home/CinematicShowcase";
import { HeritageDivider } from "@/components/ui/HeritageDivider";
import { OUTLETS } from "@/data/outlets";
import { TERMINAL_EVENTS } from "@/data/events";

const CONCEPT_STATS = [
  { label: "Illustrative Outlets", value: "40+", note: "8 culinary & retail genres", icon: Utensils },
  { label: "Commons Seating", value: "250", note: "Atrium & courtyard dining", icon: Users },
  { label: "Operating Rhythm", value: "24×7", note: "Round-the-clock concept", icon: Clock },
  { label: "Annual Cycle", value: "365", note: "Days a year destination", icon: Calendar },
];

export default function HomePage() {
  const featuredOutlets = OUTLETS.filter((o) => o.featured).slice(0, 6);
  const independentOutlets = OUTLETS.filter((o) => o.isIndependentConcept);

  return (
    <div>
      {/* 1. Signature "From Lines to Life" Interactive 3D & SVG Hero */}
      <HeroJourney />

      {/* 2. Architectural Concept Telemetry Strip (2x2 compact bento on mobile) */}
      <section aria-labelledby="stats-heading" className="bg-[#F2E8D8] py-12 text-[#211D1A] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 border-b border-[#211D1A]/15 pb-5 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#761E1A]">
                Destination Telemetry · Concept Parameters
              </p>
              <h2 id="stats-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Built around the rhythm of arrival.
              </h2>
            </div>
            <p className="max-w-sm font-mono text-[11px] leading-relaxed text-[#4E423B]">
              Supplied concept figures for architectural planning and illustrative tenant programming until site confirmation.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
            {CONCEPT_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#211D1A]/12 bg-[#E5D7C1]/55 p-4 transition hover:border-[#761E1A] sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2 text-[#761E1A]">
                    <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em] sm:text-[11px] sm:tracking-[0.2em]">
                      {stat.label}
                    </span>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-[#761E1A] sm:mt-4 sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-[#4E423B]">{stat.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HeritageDivider variant="heritage" className="bg-[#40100F]" />

      {/* 3. Blender-Rendered Architectural Cinematography */}
      <CinematicShowcase />

      {/* 4. Signature Railway Split-Flap Discovery Board */}
      <RailwayBoard />

      {/* 5. Culinary Highlights & Regional Originals (Mobile horizontal snap gallery + desktop grid) */}
      <section aria-labelledby="culinary-heading" className="bg-[#F2E8D8] py-14 text-[#211D1A] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#761E1A]">
                Curated Concourse Voices
              </p>
              <h2 id="culinary-heading" className="mt-2 text-2xl font-bold tracking-tight sm:text-5xl">
                Beloved staples meet{" "}
                <span className="font-serif italic font-normal text-[#761E1A]">Assamese originals.</span>
              </h2>
            </div>
            <div className="flex items-center justify-between gap-3 lg:col-span-5 lg:justify-end">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#761E1A]/75 md:hidden">
                Swipe cards →
              </span>
              <Link
                href="/outlets"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#761E1A] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F2E8D8] transition hover:bg-[#40100F] active:scale-[0.98] sm:px-5"
              >
                Full 40-Outlet Directory
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="no-scrollbar -mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:mt-10 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-3">
            {featuredOutlets.map((outlet) => (
              <Link
                key={outlet.unitId}
                href={`/outlets/${outlet.slug}`}
                className="group flex w-[76vw] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#211D1A]/14 bg-[#EFE3D0] shadow-sm transition duration-200 hover:border-[#761E1A] hover:shadow-md md:w-auto md:max-w-none"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#211D1A]">
                  <img
                    src={outlet.thumbnail}
                    alt={`${outlet.name} — ${outlet.cuisine}`}
                    loading="lazy"
                    className="h-full w-full object-cover outline outline-1 -outline-offset-1 outline-white/10 transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-lg bg-[#211D1A]/88 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E6AB3C] backdrop-blur-sm">
                    UNIT {outlet.unitId}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#761E1A]">
                      {outlet.cuisine}
                    </p>
                    <h3 className="mt-1 text-lg font-bold tracking-tight text-[#211D1A] group-hover:text-[#761E1A] sm:text-xl">
                      {outlet.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#4E423B] sm:text-sm">
                      {outlet.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#211D1A]/10 pt-3 font-mono text-[11px] text-[#761E1A]">
                    <span>{outlet.zone}</span>
                    <span>View Menu →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Original Independent Concepts Strip (horizontal snap on mobile) */}
          <div className="mt-10 rounded-2xl border border-[#761E1A]/20 bg-[#761E1A] p-5 text-[#F2E8D8] shadow-lg sm:mt-12 sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#E6AB3C]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Five Original Fictional Independent Restaurants
                </p>
                <p className="mt-1 text-base font-semibold sm:text-lg">
                  Born from regional stories, tea gardens, and bamboo hearths.
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#E6AB3C] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#211D1A] transition hover:bg-[#f0bc58] active:scale-[0.98]"
              >
                Locate in 3D Explorer
              </Link>
            </div>
            <div className="no-scrollbar -mx-2 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-1 md:mx-0 md:mt-6 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
              {independentOutlets.map((o) => (
                <Link
                  key={o.slug}
                  href={`/outlets/${o.slug}`}
                  className="w-[62vw] max-w-[220px] shrink-0 snap-start rounded-xl border border-[#F2E8D8]/18 bg-[#40100F]/75 p-3.5 transition hover:border-[#E6AB3C] md:w-auto md:max-w-none"
                >
                  <span className="font-mono text-[10px] text-[#E6AB3C]">UNIT {o.unitId}</span>
                  <p className="mt-1 text-sm font-bold leading-snug">{o.name}</p>
                  <p className="mt-1 text-xs text-[#F2E8D8]/70">{o.cuisine}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Events & Commercial Leasing Teaser */}
      <section aria-labelledby="leasing-teaser-heading" className="bg-[#761E1A] py-14 text-[#F2E8D8] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Cultural Events Preview */}
            <div className="min-w-0 rounded-2xl border border-[#F2E8D8]/16 bg-[#40100F]/85 p-5 shadow-lg sm:p-8 lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E6AB3C]">
                Atrium Cultural Calendar · Illustrative
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Evenings inside the concourse.
              </h2>
              <div className="mt-5 space-y-4">
                {TERMINAL_EVENTS.slice(0, 3).map((ev) => (
                  <Link
                    key={ev.slug}
                    href={`/events/${ev.slug}`}
                    className="block rounded-xl border border-[#F2E8D8]/10 bg-[#2C0908]/55 p-3.5 transition hover:border-[#E6AB3C]"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#E6AB3C] sm:text-[11px]">
                      <span>{ev.category}</span>
                      <span>{ev.timeWindow}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#F2E8D8] sm:text-base">{ev.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#F2E8D8]/75">{ev.summary}</p>
                  </Link>
                ))}
              </div>
              <Link
                href="/events"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] underline underline-offset-4"
              >
                Explore All Cultural Moments →
              </Link>
            </div>

            {/* Commercial Leasing Callout */}
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E6AB3C]/35 bg-[#211D1A] p-5 shadow-xl sm:p-8 lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E6AB3C]">
                  <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Commercial Leasing Showcase
                </p>
                <h2 id="leasing-teaser-heading" className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">
                  The next stop
                  <br />
                  <span className="font-serif italic font-normal text-[#E6AB3C]">for your business.</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#F2E8D8]/80">
                  Five curated commercial units (V01–V05) across the Heritage Pavilion and North Culinary Anchor are open for vendor concept enquiries, complete with 3D spatial previews and PNR-inspired reference tracking.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href="/leasing"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#E6AB3C] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#211D1A] transition hover:bg-[#f0bc58] active:scale-[0.98]"
                >
                  Inspect Commercial Units
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#F2E8D8]/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F2E8D8] transition hover:border-[#E6AB3C] active:scale-[0.98]"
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
