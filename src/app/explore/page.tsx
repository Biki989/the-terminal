import type { Metadata } from "next";
import { Suspense } from "react";
import { TerminalExplorer } from "@/features/terminal-explorer/TerminalExplorer";

export const metadata: Metadata = {
  title: "3D Interactive Explorer",
  description:
    "Explore THE TERMINAL in real-time 3D with roof cutaway, 40 culinary outlets, 5 commercial units, and shortest walkable corridor routing.",
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70dvh] items-center justify-center bg-[#140A1C] font-mono text-sm text-[#F2A72C]">
          Initializing THE TERMINAL 3D Explorer...
        </div>
      }
    >
      <TerminalExplorer />
    </Suspense>
  );
}
