export default function Loading() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-[#761E1A] px-4 text-center text-[#F2E8D8]">
      <img src="/brand/terminal-logo.svg" alt="" className="h-12 w-12 animate-pulse text-[#E6AB3C]" />
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-[#E6AB3C]">
        THE TERMINAL · Preparing Concourse
      </p>
    </div>
  );
}
