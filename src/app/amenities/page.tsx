import type { Metadata } from "next";
import Link from "next/link";
import { Accessibility, Baby, Compass, Armchair, Wifi, Info, Sparkles } from "lucide-react";
import { Floorplan2D } from "@/components/maps/Floorplan2D";

export const metadata: Metadata = {
  title: "Amenities & Facilities",
  description:
    "Explore the 250-seat atrium commons, barrier-free step-free access, family lounges, and concierge facilities at THE TERMINAL.",
};

const AMENITY_BLOCKS = [
  {
    title: "250-Seat Atrium Commons",
    badge: "Central Hall",
    detail: "14 communal timber table clusters with brass pedestal seating beneath the clerestory skylight monitor.",
    icon: Armchair,
  },
  {
    title: "Step-Free Barrier-Free West Ramp",
    badge: "Universal Access",
    detail: "Gentle 1:12 exterior gradient ramp along the west veranda connecting directly to wide unobstructed 2.8m–4.2m corridors.",
    icon: Accessibility,
  },
  {
    title: "Accessible Restrooms & Baby Care",
    badge: "North Promenade",
    detail: "Symmetrical North-West and North-East restroom wings equipped with step-free cubicles and dedicated infant-care stations.",
    icon: Baby,
  },
  {
    title: "Station Concierge & Wayfinding Desk",
    badge: "Pavilion Foyer",
    detail: "Central hospitality desk inside the five-bay pavilion providing printed guides, lost-and-found, and 24×7 visitor assistance.",
    icon: Info,
  },
  {
    title: "High-Speed Station Wi-Fi & Power Rails",
    badge: "Commuter Ready",
    detail: "Complimentary wireless connectivity and under-bench power outlets across courtyard seating bays.",
    icon: Wifi,
  },
  {
    title: "Cultural Performance Deck",
    badge: "Atrium Center",
    detail: "Elevated timber deck hosting unplugged acoustic residencies, pop-up talks, and community gatherings.",
    icon: Sparkles,
  },
];

export default function AmenitiesPage() {
  return (
    <div className="bg-[#F2EDF9] text-[#140A1C]">
      <section className="bg-[#170D20] py-14 text-[#EEF2F8] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
            Concourse Comfort · Conceptual Specification
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Designed for every{" "}
            <span className="font-serif italic font-normal text-[#F2A72C]">pause and gathering.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EEF2F8]/82 sm:text-base">
            Every amenity inside THE TERMINAL is mapped to the shared architectural floorplan—balancing continuous 24×7 circulation with calm, generous dining islands.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {AMENITY_BLOCKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="border border-[#140A1C]/15 bg-[#E6DEF5] p-6">
                <div className="flex items-center justify-between text-[#532B78]">
                  <span className="font-mono text-[11px] uppercase tracking-widest">{item.badge}</span>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-xl font-bold">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#3D2B4F]">{item.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#532B78]">
              Spatial Integration
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Clear sightlines from portal to promenade.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3D2B4F]">
              All 250 seating places sit inside the sunlit Central Dining Atrium while the 4.2m Central Concourse and 2.8m East/West Arcades remain completely clear for effortless movement.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/explore?mode=cutaway"
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#170D20] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#EEF2F8]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Inspect in 3D Cutaway
              </Link>
              <Link
                href="/visit"
                className="inline-flex min-h-[44px] items-center border border-[#532B78] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#532B78]"
              >
                Visitor Info & Hours
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Floorplan2D selectedUnitId={null} showFacilities />
          </div>
        </div>
      </section>
    </div>
  );
}
