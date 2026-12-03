import Link from "next/link";
import { ArrowRight, Clock, Utensils, Users, Calendar, Building2, Sparkles } from "lucide-react";
import { HeroJourney } from "@/features/cinematic-experience/HeroJourney";
import { RailwayBoard } from "@/components/home/RailwayBoard";
import { CinematicShowcase } from "@/components/home/CinematicShowcase";
import { HeritageDivider } from "@/components/ui/HeritageDivider";
import { OUTLETS } from "@/data/outlets";
import { TERMINAL_EVENTS } from "@/data/events";

const CONCEPT_STATS = [
  { label: "Illustrative Outlets", value: "40+", note: "Across 8 culinary & retail genres", icon: Utensils },
  { label: "Commons Seating", value: "250", note: "Atrium & courtyard dining capacity", icon: Users },
  { label: "Operating Rhythm", value: "24×7", note: "Round-the-clock concept access", icon: Clock },
  { label: "Annual Cycle", value: "365", note: "Days a year destination concept", icon: Calendar },
];

export default function HomePage() {
  const featuredOutlets = OUTLETS.filter((o) => o.featured).slice(0, 6);
  const independentOutlets = OUTLETS.filter((o) => o.isIndependentConcept);

  return (
    <div>
      {/* 1. Signature "From Lines to Life" Interactive 3D & SVG Scroll Journey */}
      <HeroJourney />

      {/* 2. Architectural Concept Information Strip (Warm Ivory Band) */}
      <section aria-labelledby="stats-heading" className="bg-[#F2E8D8] py-14 text-[#211D1A] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#211D1A]/15 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#761E1A]">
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

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CONCEPT_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="border border-[#211D1A]/15 bg-[#E5D7C1]/45 p-6 transition hover:border-[#761E1A]"
                >
                  <div className="flex items-center justify-between text-[#761E1A]">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                      {stat.label}
                    </span>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-4xl font-bold tracking-tight text-[#761E1A] sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs text-[#4E423B]">{stat.note}</p>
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

      {/* 5. Culinary Highlights & Regional Originals (Ivory Editorial Band) */}
      <section aria-labelledby="culinary-heading" className="bg-[#F2E8D8] py-16 text-[#211D1A] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#761E1A]">
                Curated Concourse Voices
              </p>
              <h2 id="culinary-heading" className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Beloved staples meet{" "}
                <span className="font-serif italic font-normal text-[#761E1A]">Assamese originals.</span>
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <Link
                href="/outlets"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#761E1A] bg-[#761E1A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F2E8D8] transition hover:bg-[#40100F]"
              >
                Explore Full 40-Outlet Directory
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredOutlets.map((outlet) => (
              <Link
                key={outlet.unitId}
                href={`/outlets/${outlet.slug}`}
                className="group flex flex-col overflow-hidden border border-[#211D1A]/15 bg-[#EFE3D0] transition hover:border-[#761E1A]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#211D1A]">
                  <img
                    src={outlet.thumbnail}
                    alt={`${outlet.name} — ${outlet.cuisine}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 bg-[#211D1A]/88 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E6AB3C]">
                    UNIT {outlet.unitId}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#761E1A]">
                      {outlet.cuisine}
                    </p>
                    <h3 className="mt-1 text-xl font-bold tracking-tight text-[#211D1A] group-hover:text-[#761E1A]">
                      {outlet.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[#4E423B]">{outlet.description}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#211D1A]/10 pt-3 font-mono text-[11px] text-[#761E1A]">
                    <span>{outlet.zone}</span>
                    <span>View Menu & Map →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Original Independent Concepts Strip */}
          <div className="mt-12 border border-[#761E1A]/25 bg-[#761E1A] p-6 text-[#F2E8D8] sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.22em] text-[#E6AB3C]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Five Original Fictional Independent Restaurants
                </p>
                <p className="mt-1 text-lg font-semibold">
                  Born from regional stories, tea gardens, and bamboo hearths.
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#E6AB3C] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#211D1A]"
              >
                Locate in 3D Explorer
              </Link>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {independentOutlets.map((o) => (
                <Link
                  key={o.slug}
                  href={`/outlets/${o.slug}`}
                  className="border border-[#F2E8D8]/20 bg-[#40100F]/70 p-3.5 transition hover:border-[#E6AB3C]"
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
      <section aria-labelledby="leasing-teaser-heading" className="bg-[#761E1A] py-16 text-[#F2E8D8] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Cultural Events Preview */}
            <div className="border border-[#F2E8D8]/18 bg-[#40100F]/80 p-6 sm:p-8 lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#E6AB3C]">
                Atrium Cultural Calendar · Illustrative
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Evenings inside the concourse.
              </h2>
              <div className="mt-6 space-y-4">
                {TERMINAL_EVENTS.slice(0, 3).map((ev) => (
                  <Link
                    key={ev.slug}
                    href={`/events/${ev.slug}`}
                    className="block border-b border-[#F2E8D8]/12 pb-4 transition hover:border-[#E6AB3C]"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#E6AB3C]">
                      <span>{ev.category}</span>
                      <span>{ev.timeWindow}</span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-[#F2E8D8]">{ev.title}</p>
                    <p className="mt-1 text-xs text-[#F2E8D8]/75">{ev.summary}</p>
                  </Link>
                ))}
              </div>
              <Link
                href="/events"
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] underline underline-offset-4"
              >
                Explore All Cultural Moments →
              </Link>
            </div>

            {/* Commercial Leasing Callout */}
            <div className="flex flex-col justify-between border border-[#E6AB3C]/40 bg-[#211D1A] p-6 sm:p-8 lg:col-span-6">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-[#E6AB3C]">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Commercial Leasing Showcase
                </p>
                <h2 id="leasing-teaser-heading" className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                  The next stop
                  <br />
                  <span className="font-serif italic font-normal text-[#E6AB3C]">for your business.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#F2E8D8]/80">
                  Five curated commercial units (V01–V05) across the Heritage Pavilion and North Culinary Anchor are open for vendor concept enquiries, complete with 3D spatial previews and PNR-inspired reference tracking.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/leasing"
                  className="inline-flex min-h-[46px] items-center gap-2 bg-[#E6AB3C] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#211D1A] transition hover:bg-[#f0bc58]"
                >
                  Inspect Commercial Units
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#F2E8D8]/30 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F2E8D8] hover:border-[#E6AB3C]"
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
