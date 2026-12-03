import Link from "next/link";
import { HeritageDivider } from "@/components/ui/HeritageDivider";

export function Footer() {
  return (
    <footer className="bg-[#0F0814] text-[#EEF2F8]">
      <HeritageDivider variant="railway" />
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/brand/terminal-logo.svg"
                alt="THE TERMINAL Emblem"
                width={42}
                height={42}
                className="h-10 w-10 text-[#EEF2F8]"
              />
              <div>
                <p className="text-base font-bold tracking-[0.22em]">THE TERMINAL</p>
                <p className="font-mono text-xs tracking-[0.25em] text-[#F2A72C]">
                  RETAIL · FOOD · FUN
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#AAB6CA]">
              An architectural culinary, retail, and cultural destination inspired by heritage railway journeys in Assam, reimagined in brushed silver, aubergine stone, and marigold light.
            </p>
            <p className="mt-4 border-l-2 border-[#DFD5F2]/40 pl-3 font-mono text-[11px] leading-relaxed text-[#AAB6CA]/80">
              Illustrative showcase notice: concept capacities (40+ outlets, 250 seats, 24×7 rhythm), tenant line-ups, and leasing bay specs remain illustrative until confirmed by site operators.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#DFD5F2]">
              Destination
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/outlets" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Culinary Studios (40)
                </Link>
              </li>
              <li>
                <Link href="/explore" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  3D Concourse Explorer
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Nocturnal Culture
                </Link>
              </li>
              <li>
                <Link href="/amenities" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Seating & Amenities
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Architectural Story
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#DFD5F2]">
              Visitor & Commercial
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/visit" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Plan Your Visit & Wayfinding
                </Link>
              </li>
              <li>
                <Link href="/leasing" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Commercial Leasing (5 Units)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  General Enquiries
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[#AAB6CA] transition hover:text-[#F2A72C]">
                  Privacy & Enquiry Notice
                </Link>
              </li>
            </ul>
            <div className="mt-6 rounded-xl border border-[#EEF2F8]/12 bg-[#170D20] p-3.5 font-mono text-xs text-[#DFD5F2]">
              <span className="text-[#F2A72C]">CONCEPT STATUS:</span> 24×7 · 365 DAYS ILLUSTRATIVE OPERATING MODEL
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#EEF2F8]/10 pt-6 font-mono text-xs text-[#AAB6CA]/70 sm:flex-row">
          <p>© {new Date().getFullYear()} THE TERMINAL — Architectural Showcase Portfolio.</p>
          <p>FROM LINES TO LIFE · GUWAHATI STATION HERITAGE INSPIRATION</p>
        </div>
      </div>
    </footer>
  );
}
