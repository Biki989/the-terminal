import Link from "next/link";
import { HeritageDivider } from "@/components/ui/HeritageDivider";

export function Footer() {
  return (
    <footer className="bg-[#211D1A] text-[#F2E8D8]">
      <HeritageDivider variant="railway" />
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/brand/terminal-logo.svg"
                alt="THE TERMINAL Emblem"
                width={42}
                height={42}
                className="h-10 w-10 text-[#F2E8D8]"
              />
              <div>
                <p className="text-base font-bold tracking-[0.22em]">THE TERMINAL</p>
                <p className="font-mono text-xs tracking-[0.25em] text-[#E6AB3C]">
                  RETAIL · FOOD · FUN
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#F2E8D8]/78">
              An architectural culinary, retail, and cultural destination inspired by the heritage five-gable silhouette and railway journeys of Guwahati.
            </p>
            <p className="mt-4 border-l-2 border-[#E6AB3C]/50 pl-3 font-mono text-[11px] leading-relaxed text-[#F2E8D8]/65">
              Illustrative showcase notice: architectural dimensions, 40+ outlet line-ups, 250-seat capacity, 24×7 concept metrics, and cultural programmes shown on this site are illustrative until confirmed by site operators.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#E6AB3C]">
              Destination
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/explore" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  3D Interactive Explorer
                </Link>
              </li>
              <li>
                <Link href="/outlets" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Culinary Directory (40)
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Cultural Events
                </Link>
              </li>
              <li>
                <Link href="/amenities" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Seating & Amenities
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Heritage Architecture
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#E6AB3C]">
              Visitor & Commercial
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/visit" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Plan Your Visit & Wayfinding
                </Link>
              </li>
              <li>
                <Link href="/leasing" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Commercial Leasing (5 Units)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  General Enquiries
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[#F2E8D8]/80 hover:text-[#E6AB3C]">
                  Privacy & Enquiry Notice
                </Link>
              </li>
            </ul>
            <div className="mt-6 border border-[#F2E8D8]/15 bg-[#171412] p-3.5 font-mono text-xs text-[#F2E8D8]/75">
              <span className="text-[#E6AB3C]">CONCEPT STATUS:</span> 24×7 · 365 DAYS ILLUSTRATIVE OPERATING MODEL
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#F2E8D8]/12 pt-6 font-mono text-xs text-[#F2E8D8]/55 sm:flex-row">
          <p>© {new Date().getFullYear()} THE TERMINAL — Architectural Showcase Concept.</p>
          <p>FROM LINES TO LIFE · GUWAHATI STATION HERITAGE INSPIRATION</p>
        </div>
      </div>
    </footer>
  );
}
