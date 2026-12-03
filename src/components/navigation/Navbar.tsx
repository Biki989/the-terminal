"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, Eye, Sparkles } from "lucide-react";
import { useTerminalStore } from "@/stores/useTerminalStore";

const NAV_LINKS = [
  { href: "/explore", label: "Explore 3D" },
  { href: "/outlets", label: "Outlets" },
  { href: "/events", label: "Events" },
  { href: "/amenities", label: "Amenities" },
  { href: "/visit", label: "Visit" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;
  const setMobileOpen = (open: boolean) => setOpenAtPath(open ? pathname : null);
  const reducedMotion = useTerminalStore((s) => s.reducedMotion);
  const setReducedMotion = useTerminalStore((s) => s.setReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) setReducedMotion(true);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setReducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAtPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[#F2E8D8]/15 bg-[#40100F]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 text-[#F2E8D8] focus-visible:outline-[#E6AB3C]"
          aria-label="THE TERMINAL Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6AB3C]/45 bg-[#761E1A] p-1.5 text-[#F2E8D8] transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 120 120" fill="none" className="h-full w-full" aria-hidden="true">
              <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="7" />
              <path d="M 24 32 H 96 L 88 43 H 66 V 104 H 54 V 43 H 32 Z" fill="currentColor" />
              <path d="M 28 49 H 48 V 59 H 39 V 96 H 28 Z" fill="currentColor" />
              <path d="M 72 49 H 92 V 96 H 81 V 59 H 72 Z" fill="currentColor" />
            </svg>
          </span>
          <div className="leading-none">
            <span className="block text-sm font-bold tracking-[0.22em] text-[#F2E8D8]">
              THE TERMINAL
            </span>
            <span className="mt-0.5 block font-mono text-[10px] tracking-[0.26em] text-[#E6AB3C]">
              RETAIL · FOOD · FUN
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[40px] inline-flex items-center px-3.5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? "text-[#E6AB3C] underline decoration-[#E6AB3C] decoration-2 underline-offset-8"
                    : "text-[#F2E8D8]/85 hover:text-[#E6AB3C]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => setReducedMotion(!reducedMotion)}
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Motion reduced — click to enable full animations" : "Click to reduce motion"}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[#F2E8D8]/20 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F2E8D8]/80 transition hover:border-[#E6AB3C] hover:text-[#E6AB3C]"
          >
            {reducedMotion ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            {reducedMotion ? "Calm Mode" : "Motion On"}
          </button>

          <Link
            href="/leasing"
            className="inline-flex min-h-[42px] items-center gap-2 bg-[#E6AB3C] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#211D1A] transition hover:bg-[#f0bc58]"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Leasing
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border border-[#F2E8D8]/25 text-[#F2E8D8] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#F2E8D8]/15 bg-[#40100F] px-4 pb-6 pt-4 lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[46px] items-center justify-between border-b border-[#F2E8D8]/10 px-2 py-2.5 text-sm font-medium uppercase tracking-[0.14em] ${
                    active ? "text-[#E6AB3C]" : "text-[#F2E8D8]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[#E6AB3C]/70">→</span>
                </Link>
              );
            })}
            <Link
              href="/leasing"
              className="mt-3 flex min-h-[46px] items-center justify-center bg-[#E6AB3C] px-4 py-3 text-sm font-bold uppercase tracking-[0.14em] text-[#211D1A]"
            >
              Commercial Leasing
            </Link>
            <div className="mt-3 flex items-center justify-between gap-2 pt-2">
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center px-2 font-mono text-xs uppercase tracking-wider text-[#F2E8D8]/80 underline"
              >
                Contact
              </Link>
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                aria-pressed={reducedMotion}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 border border-[#F2E8D8]/25 px-3 font-mono text-xs uppercase text-[#F2E8D8]"
              >
                {reducedMotion ? "Calm Mode: On" : "Motion: On"}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
