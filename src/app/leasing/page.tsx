"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Compass, Maximize, Zap, Layers } from "lucide-react";
import { COMMERCIAL_UNITS } from "@/data/commercial-units";
import { Floorplan2D } from "@/components/maps/Floorplan2D";
import { VendorEnquiryForm } from "@/features/vendor-enquiries/VendorEnquiryForm";

function LeasingContent() {
  const searchParams = useSearchParams();
  const paramUnit = searchParams.get("unit")?.toUpperCase();
  const validParamUnit =
    paramUnit && COMMERCIAL_UNITS.some((c) => c.unitId === paramUnit) ? paramUnit : null;

  const [pickedUnitId, setPickedUnitId] = useState<string | null>(null);
  const selectedUnitId = pickedUnitId ?? validParamUnit ?? "V01";
  const setSelectedUnitId = (id: string) => setPickedUnitId(id);

  const activeUnit = COMMERCIAL_UNITS.find((c) => c.unitId === selectedUnitId) ?? COMMERCIAL_UNITS[0];

  return (
    <div className="bg-[#F2EDF9] text-[#140A1C]">
      {/* Hero */}
      <section className="bg-[#170D20] py-14 text-[#EEF2F8] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
            Commercial Leasing · Five Illustrative Bays
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
            The next stop
            <br />
            <span className="font-serif italic font-normal text-[#F2A72C]">for your business.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EEF2F8]/84 sm:text-base">
            Select any of our five vacant showcase units across the Heritage Pavilion and Atrium Commons to inspect dimensions, utility infrastructure, and prefill your vendor enquiry.
          </p>
        </div>
      </section>

      {/* Interactive Unit Picker + Floorplan + Enquiry Form */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: 5 Units + Selected Unit Preview + Floorplan */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#532B78]">
                01 · Choose Commercial Bay
              </h2>
              <div className="mt-3 grid gap-2.5">
                {COMMERCIAL_UNITS.map((unit) => {
                  const selected = unit.unitId === selectedUnitId;
                  return (
                    <button
                      key={unit.unitId}
                      type="button"
                      onClick={() => setSelectedUnitId(unit.unitId)}
                      aria-pressed={selected}
                      className={`flex w-full cursor-pointer items-center justify-between border p-4 text-left transition ${
                        selected
                          ? "border-[#532B78] bg-[#170D20] text-[#EEF2F8]"
                          : "border-[#140A1C]/18 bg-[#E6DEF5] text-[#140A1C] hover:border-[#532B78]"
                      }`}
                    >
                      <div>
                        <span
                          className={`font-mono text-[10px] uppercase tracking-widest ${
                            selected ? "text-[#F2A72C]" : "text-[#532B78]"
                          }`}
                        >
                          {unit.unitId} · {unit.zone}
                        </span>
                        <p className="mt-0.5 text-base font-bold">{unit.title}</p>
                        <p className={`text-xs ${selected ? "text-[#EEF2F8]/80" : "text-[#3D2B4F]"}`}>
                          {unit.recommendedUse}
                        </p>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs">
                        <p className="font-bold">{unit.areaSqM} m²</p>
                        <p className={selected ? "text-[#F2A72C]" : "text-[#3D2B4F]"}>{unit.areaSqFt} sq ft</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Unit Detail Card */}
            <div className="border border-[#140A1C]/18 bg-[#E6DEF5] p-5">
              <div className="aspect-video overflow-hidden bg-[#140A1C]">
                <img
                  src={activeUnit.image}
                  alt={`Concept showcase for ${activeUnit.title}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs uppercase text-[#532B78]">
                    UNIT {activeUnit.unitId} · {activeUnit.availability}
                  </span>
                  <h3 className="text-xl font-bold">{activeUnit.title}</h3>
                </div>
                <Link
                  href={`/explore?unit=${activeUnit.unitId}&mode=cutaway`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#170D20] px-3.5 py-1.5 font-mono text-xs uppercase text-[#EEF2F8]"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  Inspect in 3D
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#140A1C]/12 pt-4 font-mono text-xs">
                <div className="flex items-start gap-2">
                  <Maximize className="mt-0.5 h-3.5 w-3.5 text-[#532B78]" aria-hidden="true" />
                  <div>
                    <span className="text-[#3D2B4F]">Dimensions</span>
                    <p className="font-semibold text-[#140A1C]">{activeUnit.dimensionsM}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Layers className="mt-0.5 h-3.5 w-3.5 text-[#532B78]" aria-hidden="true" />
                  <div>
                    <span className="text-[#3D2B4F]">Frontage</span>
                    <p className="font-semibold text-[#140A1C]">{activeUnit.frontageM} m Clear Opening</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-[#140A1C]/12 pt-3">
                <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#532B78]">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" /> Concept Utility Infrastructure
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {activeUnit.utilitySpecs.map((spec) => (
                    <li
                      key={spec}
                      className="border border-[#140A1C]/20 bg-[#F2EDF9] px-2.5 py-1 font-mono text-[11px]"
                    >
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#532B78]">
                Spatial Position on Concourse Floorplan
              </h3>
              <Floorplan2D
                selectedUnitId={selectedUnitId}
                onSelectUnit={(id) => {
                  if (id.startsWith("V")) setSelectedUnitId(id);
                }}
                compact
              />
            </div>
          </div>

          {/* Right Column: Three-Stage Vendor Enquiry Form */}
          <div className="lg:col-span-6">
            <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#532B78]">
              02 · Submit Concept Enquiry
            </h2>
            <VendorEnquiryForm selectedUnitId={selectedUnitId} onSelectUnit={setSelectedUnitId} />
          </div>
        </div>
      </section>
    </div>
  );
}

export default function LeasingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60dvh] items-center justify-center bg-[#F2EDF9] font-mono text-sm text-[#532B78]">
          Loading Commercial Leasing Showcase...
        </div>
      }
    >
      <LeasingContent />
    </Suspense>
  );
}
