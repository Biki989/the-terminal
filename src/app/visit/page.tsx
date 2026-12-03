import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MapPin, Train, Accessibility, HelpCircle, Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Plan Your Visit",
  description:
    "Visitor guide, 24×7 operating concept, accessibility overview, and FAQs for THE TERMINAL architectural destination.",
};

const FAQS = [
  {
    q: "Is THE TERMINAL an official railway ticketing or PNR booking counter?",
    a: "No. THE TERMINAL is a culinary, retail, and cultural destination inspired by the heritage architecture and railway heritage of Guwahati. Our PNR-inspired visual motifs are strictly part of our destination wayfinding and leasing experience.",
  },
  {
    q: "Are the 40+ brands and 24×7 schedules confirmed?",
    a: "All brands, dining capacities (250 seats), operating hours (24×7 / 365 days), and event schedules displayed in this digital showcase are illustrative architectural and commercial concepts until formal operator confirmation.",
  },
  {
    q: "Is the building accessible for wheelchair users and strollers?",
    a: "Yes. The conceptual complex features a gentle step-free West Veranda Access Ramp leading onto the continuous 1.05m terrazzo concourse deck, wide 2.8m–4.2m corridors, and accessible North Promenade restrooms.",
  },
  {
    q: "Can I preview outlet locations without WebGL or 3D?",
    a: "Yes. Both our Outlet Directory (/outlets) and Terminal Explorer (/explore) include a complete accessible 2D SVG floorplan, turn-by-turn corridor directions, and full keyboard navigation.",
  },
];

export default function VisitPage() {
  return (
    <div className="bg-[#F2EDF9] text-[#140A1C]">
      <section className="bg-[#170D20] py-14 text-[#EEF2F8] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
            Visitor Orientation · Illustrative Guide
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Open to arrivals{" "}
            <span className="font-serif italic font-normal text-[#F2A72C]">around the clock.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EEF2F8]/82 sm:text-base">
            Inspired by the continuous energy of Guwahati Railway Station, THE TERMINAL is envisioned as a round-the-clock meeting ground for food, craftsmanship, and rest.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="border border-[#140A1C]/15 bg-[#E6DEF5] p-6">
            <Clock className="h-5 w-5 text-[#532B78]" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold">24×7 · 365 Concept Rhythm</h2>
            <p className="mt-2 text-sm text-[#3D2B4F]">
              Conceptual core concourse access operates 24 hours a day, 365 days a year. Individual outlet kitchen hours may vary by tenant.
            </p>
          </div>
          <div className="border border-[#140A1C]/15 bg-[#E6DEF5] p-6">
            <Train className="h-5 w-5 text-[#532B78]" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold">Architectural Context</h2>
            <p className="mt-2 text-sm text-[#3D2B4F]">
              Conceptually inspired by Guwahati Railway Station heritage aesthetics. Exact street coordinates and transit bays will be published upon project confirmation.
            </p>
          </div>
          <div className="border border-[#140A1C]/15 bg-[#E6DEF5] p-6">
            <Accessibility className="h-5 w-5 text-[#532B78]" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold">Barrier-Free Entries</h2>
            <p className="mt-2 text-sm text-[#3D2B4F]">
              Enter via the Grand Central 3-step Portal (Bay 3), the East Concourse Entry, or the step-free West Veranda Ramp.
            </p>
          </div>
        </div>

        {/* Wayfinding Shortcut */}
        <div className="mt-10 flex flex-col justify-between gap-6 border border-[#532B78]/25 bg-[#170D20] p-8 text-[#EEF2F8] sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F2A72C]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Interactive Concourse Wayfinding
            </p>
            <h2 className="mt-1 text-2xl font-bold">Calculate walking directions before you arrive.</h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 bg-[#F2A72C] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#140A1C]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Launch Terminal Explorer
          </Link>
        </div>

        {/* FAQs */}
        <div className="mt-14">
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <HelpCircle className="h-6 w-6 text-[#532B78]" aria-hidden="true" />
            Frequently Asked Questions
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div key={item.q} className="border border-[#140A1C]/15 bg-[#E6DEF5] p-6">
                <h3 className="text-base font-bold text-[#532B78]">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3D2B4F]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
