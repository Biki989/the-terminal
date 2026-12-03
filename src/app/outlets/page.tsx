import type { Metadata } from "next";
import { Suspense } from "react";
import { OutletDirectory } from "@/features/outlet-directory/OutletDirectory";

export const metadata: Metadata = {
  title: "Outlets Directory",
  description:
    "Browse 40 illustrative restaurants, specialty coffee roasteries, tea houses, and regional culinary concepts inside THE TERMINAL.",
};

export default function OutletsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60dvh] items-center justify-center bg-[#F2EDF9] font-mono text-sm text-[#532B78]">
          Loading 40 concourse kitchens...
        </div>
      }
    >
      <OutletDirectory />
    </Suspense>
  );
}
