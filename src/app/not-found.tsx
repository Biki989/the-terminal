import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-[#170D20] px-4 text-center text-[#EEF2F8]">
      <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
        Signal 404 · Platform Not Found
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
        This track leads elsewhere.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#EEF2F8]/80">
        Return to the main architectural concourse or explore the 40 culinary identities inside THE TERMINAL.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center bg-[#F2A72C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#140A1C]"
        >
          Return Home
        </Link>
        <Link
          href="/explore"
          className="inline-flex min-h-[44px] items-center border border-[#EEF2F8]/35 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#EEF2F8]"
        >
          Open 3D Explorer
        </Link>
      </div>
    </div>
  );
}
