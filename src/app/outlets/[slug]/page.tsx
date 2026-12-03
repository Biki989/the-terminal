import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Compass, MapPin, Utensils, Info } from "lucide-react";
import { OUTLETS, getOutletBySlug } from "@/data/outlets";
import { findWalkableRoute } from "@/lib/pathfinding";
import { Floorplan2D } from "@/components/maps/Floorplan2D";

export async function generateStaticParams() {
  return OUTLETS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const outlet = getOutletBySlug(slug);
  if (!outlet) return { title: "Outlet Not Found" };
  return {
    title: `${outlet.name} (Unit ${outlet.unitId})`,
    description: `${outlet.name} — ${outlet.cuisine} illustrative concept at THE TERMINAL. ${outlet.description}`,
  };
}

export default async function OutletDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const outlet = getOutletBySlug(slug);
  if (!outlet) notFound();

  const route = findWalkableRoute("n_ent_main", outlet.nodeId);
  const related = OUTLETS.filter((o) => o.cuisine === outlet.cuisine && o.slug !== outlet.slug).slice(0, 3);

  return (
    <div className="bg-[#F2E8D8] text-[#211D1A]">
      {/* Hero */}
      <section className="bg-[#761E1A] py-12 text-[#F2E8D8] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/outlets"
            className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Outlet Directory
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest">
                <span className="bg-[#E6AB3C] px-2.5 py-1 font-bold text-[#211D1A]">
                  UNIT {outlet.unitId}
                </span>
                <span className="border border-[#F2E8D8]/30 px-2.5 py-1 text-[#F2E8D8]">
                  {outlet.cuisine}
                </span>
                {outlet.isIndependentConcept && (
                  <span className="border border-[#C45C43] bg-[#40100F] px-2.5 py-1 text-[#E6AB3C]">
                    Original Concept
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{outlet.name}</h1>
              <p className="mt-4 text-base leading-relaxed text-[#F2E8D8]/85">{outlet.description}</p>
              <p className="mt-3 text-sm italic text-[#F2E8D8]/75">{outlet.editorialStory}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#F2E8D8]/15 pt-5 font-mono text-xs">
                <div>
                  <span className="flex items-center gap-1.5 text-[#E6AB3C]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Location
                  </span>
                  <p className="mt-1 text-[#F2E8D8]">{outlet.zone}</p>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-[#E6AB3C]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Concept Hours
                  </span>
                  <p className="mt-1 text-[#F2E8D8]">{outlet.openingHoursConcept}</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/explore?unit=${outlet.unitId}&mode=cutaway`}
                  className="inline-flex min-h-[46px] items-center gap-2 bg-[#E6AB3C] px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#211D1A] transition hover:bg-[#f0bc58]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Locate in 3D Explorer
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden border border-[#E6AB3C]/35 bg-[#211D1A] shadow-2xl">
                <img
                  src={outlet.heroImage}
                  alt={`${outlet.name} culinary showcase`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Menu & Wayfinding */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-6">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#761E1A]">
                <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                Signature Menu Preview
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">House Highlights</h2>
              <div className="mt-5 divide-y divide-[#211D1A]/15 border border-[#211D1A]/15 bg-[#EFE3D0]">
                {outlet.menuPreview.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="font-semibold text-[#211D1A]">{item.name}</p>
                      <p className="mt-0.5 text-xs text-[#4E423B]">{item.note}</p>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <span className="border border-[#761E1A]/35 px-2 py-0.5 text-[#761E1A]">
                        {item.dietary}
                      </span>
                      <p className="mt-1 text-[10px] text-[#4E423B]">{item.priceConcept}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#211D1A]/15 bg-[#EFE3D0] p-5">
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#761E1A]">
                <Info className="h-4 w-4" aria-hidden="true" />
                Dietary & Concept Notes
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#4E423B]">
                {outlet.dietaryNotes.map((d) => (
                  <li key={d}>{d}</li>
                ))}
                <li>
                  Illustrative showcase profile — tenant tenancy, menu items, and operating schedules remain subject to operator confirmation.
                </li>
              </ul>
            </div>
          </div>

          {/* Embedded 2D Architectural Map & Corridor Directions */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#761E1A]">
              Conceptual Floorplan & Corridor Route
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Wayfinding from Bay 3 Portal
            </h2>
            <div className="mt-5">
              <Floorplan2D selectedUnitId={outlet.unitId} route={route} compact />
            </div>
            {route.found && (
              <div className="mt-4 border border-[#211D1A]/15 bg-[#EFE3D0] p-4 font-mono text-xs">
                <p className="font-bold text-[#761E1A]">
                  Corridor Distance: {route.distanceMetres} m · ~{route.estimatedMinutes} min walk
                </p>
                <ol className="mt-2 space-y-1 text-[#4E423B]">
                  {route.directions.map((step, i) => (
                    <li key={i}>
                      {i + 1}. {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Related Outlets */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-[#211D1A]/15 pt-12">
            <h2 className="text-2xl font-bold tracking-tight">More in {outlet.cuisine}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/outlets/${r.slug}`}
                  className="group border border-[#211D1A]/15 bg-[#EFE3D0] p-5 transition hover:border-[#761E1A]"
                >
                  <span className="font-mono text-xs text-[#761E1A]">UNIT {r.unitId}</span>
                  <h3 className="mt-1 text-lg font-bold group-hover:text-[#761E1A]">{r.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#4E423B]">{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
