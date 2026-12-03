"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-[#170D20] px-4 text-center text-[#EEF2F8]">
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#F2A72C]">
        Signal Interrupted
      </p>
      <h2 className="mt-3 text-3xl font-bold">Something paused along the line.</h2>
      <p className="mt-2 max-w-md text-sm text-[#EEF2F8]/80">
        {error.message || "An unexpected rendering error occurred."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 min-h-[44px] cursor-pointer bg-[#F2A72C] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#140A1C]"
      >
        Retry Route
      </button>
    </div>
  );
}
