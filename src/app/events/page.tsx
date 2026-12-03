"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, Clock, MapPin, ArrowUpRight } from "lucide-react";
import { TERMINAL_EVENTS, type TerminalEvent } from "@/data/events";

const CATEGORIES: Array<"All" | TerminalEvent["category"]> = [
  "All",
  "Food Festival",
  "Live Music & Culture",
  "Launch Showcase",
  "Night Market",
];

export default function EventsPage() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | TerminalEvent["category"]>("All");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return TERMINAL_EVENTS;
    return TERMINAL_EVENTS.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="bg-[#F2E8D8] text-[#211D1A]">
      <section className="bg-[#761E1A] py-14 text-[#F2E8D8] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#E6AB3C]">
            Atrium Cultural Calendar · Illustrative Programme
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Gatherings beneath{" "}
            <span className="font-serif italic font-normal text-[#E6AB3C]">the timber trusses.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F2E8D8]/82 sm:text-base">
            From midnight supper trails and weekend acoustic residencies to heritage architecture walks, explore the conceptual cultural rhythm of THE TERMINAL.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCategory(c)}
                aria-pressed={selectedCategory === c}
                className={`min-h-[40px] cursor-pointer px-4 font-mono text-xs uppercase tracking-wider transition ${
                  selectedCategory === c
                    ? "bg-[#E6AB3C] font-bold text-[#211D1A]"
                    : "border border-[#F2E8D8]/25 bg-[#40100F] text-[#F2E8D8] hover:border-[#E6AB3C]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((ev) => (
            <Link
              key={ev.slug}
              href={`/events/${ev.slug}`}
              className="group flex flex-col overflow-hidden border border-[#211D1A]/15 bg-[#EFE3D0] transition hover:border-[#761E1A]"
            >
              <div className="relative aspect-video overflow-hidden bg-[#211D1A]">
                <img
                  src={ev.image}
                  alt={ev.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 bg-[#211D1A]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#E6AB3C]">
                  {ev.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#761E1A]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> {ev.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {ev.timeWindow}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight group-hover:text-[#761E1A]">
                    {ev.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E423B]">{ev.summary}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#211D1A]/12 pt-4 font-mono text-xs text-[#761E1A]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {ev.locationZone}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
