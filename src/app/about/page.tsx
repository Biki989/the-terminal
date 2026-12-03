import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Layers } from "lucide-react";
import { HeritageDivider } from "@/components/ui/HeritageDivider";

export const metadata: Metadata = {
  title: "Architecture & Story",
  description:
    "Rooted in heritage. Built for today. Explore how a flat five-gable architectural elevation became a full 3D culinary destination.",
};

const MATERIAL_STUDIES = [
  { name: "Deep Aubergine Marble", hex: "#170D20", note: "Honed obsidian-plum architectural piers & fluted bar counters." },
  { name: "Brushed Ice Silver", hex: "#EEF2F8", note: "Anisotropic vaulted steel arches, espresso towers & rail trim." },
  { name: "Pale Lavender Limestone", hex: "#DFD5F2", note: "Soft mineral gallery uplight panels & editorial contrast bays." },
  { name: "Burnished Marigold Brass", hex: "#F2A72C", note: "Warm dome pendants, index pins & storefront service ledges." },
  { name: "Heritage Terracotta Tile", hex: "#73201B", note: "Staggered roof courses echoing classic Assam junction architecture." },
  { name: "Honed Concourse Terrazzo", hex: "#2D1938", note: "Dark aubergine aggregate inlaid with silver and brass flecks." },
];

export default function AboutPage() {
  return (
    <div className="bg-[#170D20] text-[#EEF2F8]">
      {/* Architectural Hero */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
            Architectural Monograph · From Lines to Life
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
            Rooted in heritage.
            <br />
            <span className="font-serif italic font-normal text-[#F2A72C]">Built for today.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#EEF2F8]/85">
            Every physical beam, finial ring, and glazed mullion in THE TERMINAL traces back to a single five-gable architectural elevation. Rather than treating heritage as ornament alone, we translated those drawn proportions into an honest, walkable modern food hall.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <figure className="border border-[#EEF2F8]/20 bg-[#21132D] p-4">
              <img
                src="/brand/terminal-elevation.svg"
                alt="Reconstructed architectural vector elevation with five gables and railway track borders"
                className="w-full"
              />
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wider text-[#F2A72C]">
                01 · Reconstructed Heritage Line Elevation (24.0m × 11.65m Ridge)
              </figcaption>
            </figure>

            <figure className="border border-[#EEF2F8]/20 bg-[#21132D] p-4">
              <img
                src="/media/architecture/pavilion-twilight.png"
                alt="3D twilight render of the reconstructed heritage five-gable pavilion"
                className="aspect-[1000/560] w-full object-cover"
              />
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wider text-[#F2A72C]">
                02 · Realized 3D Geometry & Evening Illumination Study
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <HeritageDivider variant="heritage" className="bg-[#21132D]" />

      {/* Exploded Cutaway & Rear Hall Expansion */}
      <section className="bg-[#F2EDF9] py-16 text-[#140A1C] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#532B78]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                Spatial Expansion Architecture
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                How five entrance bays expand into 40+ kitchens.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#3D2B4F] sm:text-base">
                The 24m × 13m front heritage pavilion preserves the unmistakable five-gable skyline along the boulevard. Directly behind it, a 23.4m × 24.0m clerestory culinary hall extends northward—creating 880 m² of sunlit terrazzo circulation, central dining islands for 250 guests, and perimeter booths without distorting the iconic front silhouette.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/explore?mode=cutaway"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#170D20] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#EEF2F8]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Inspect Cutaway in 3D
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <figure className="border border-[#140A1C]/15 bg-[#E6DEF5] p-3">
                <img
                  src="/media/architecture/pavilion-cutaway.png"
                  alt="Exploded roof cutaway view revealing 40 outlets and central dining atrium"
                  className="w-full object-cover"
                />
                <figcaption className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#532B78]">
                  Blender 5.3 Exploded Roof Cutaway — Full Complex Model
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Material Studies */}
          <div className="mt-16 border-t border-[#140A1C]/15 pt-14">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#532B78]">
              PBR Material Palette
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">Tactile surfaces of the station.</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {MATERIAL_STUDIES.map((mat) => (
                <div key={mat.name} className="flex items-start gap-4 border border-[#140A1C]/15 bg-[#E6DEF5] p-5">
                  <span
                    className="h-12 w-12 shrink-0 border border-[#140A1C]/20"
                    style={{ backgroundColor: mat.hex }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-bold text-[#140A1C]">{mat.name}</h3>
                    <p className="font-mono text-[11px] text-[#532B78]">{mat.hex}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#3D2B4F]">{mat.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
