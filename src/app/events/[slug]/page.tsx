import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, MapPin, Compass } from "lucide-react";
import { TERMINAL_EVENTS, getEventBySlug } from "@/data/events";

export async function generateStaticParams() {
  return TERMINAL_EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ev = getEventBySlug(slug);
  if (!ev) return { title: "Event Not Found" };
  return { title: ev.title, description: ev.summary };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ev = getEventBySlug(slug);
  if (!ev) notFound();

  return (
    <div className="bg-[#F2E8D8] text-[#211D1A]">
      <section className="bg-[#761E1A] py-14 text-[#F2E8D8]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Events
          </Link>

          <span className="mt-6 inline-block bg-[#E6AB3C] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#211D1A]">
            {ev.category} · Illustrative Event
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{ev.title}</h1>

          <div className="mt-6 flex flex-wrap gap-6 font-mono text-xs text-[#F2E8D8]/85">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#E6AB3C]" aria-hidden="true" /> {ev.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#E6AB3C]" aria-hidden="true" /> {ev.timeWindow}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#E6AB3C]" aria-hidden="true" /> {ev.locationZone}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="aspect-video overflow-hidden border border-[#211D1A]/15 bg-[#211D1A]">
          <img src={ev.image} alt={ev.title} className="h-full w-full object-cover" />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-bold">Programme Overview</h2>
            {ev.editorialBody.map((para, i) => (
              <p key={i} className="leading-relaxed text-[#4E423B]">
                {para}
              </p>
            ))}
          </div>

          <div className="border border-[#211D1A]/15 bg-[#EFE3D0] p-6 lg:col-span-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#761E1A]">
              Key Highlights (Illustrative)
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#211D1A]">
              {ev.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span className="mt-1 text-[#761E1A]">■</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/explore?mode=cutaway"
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#761E1A] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F2E8D8]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              View Atrium Stage in 3D
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
