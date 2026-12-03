export default function Loading() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-[#170D20] px-4 text-center text-[#EEF2F8]">
      <img src="/brand/terminal-logo.svg" alt="" className="h-12 w-12 animate-pulse text-[#F2A72C]" />
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
        THE TERMINAL · Preparing Concourse
      </p>
    </div>
  );
}
