"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, Eye, Sparkles, Home, Box, Utensils, CalendarDays } from "lucide-react";
import { useTerminalStore } from "@/stores/useTerminalStore";

const NAV_LINKS = [
  { href: "/explore", label: "Explore 3D" },
  { href: "/outlets", label: "Outlets" },
  { href: "/events", label: "Events" },
  { href: "/amenities", label: "Amenities" },
  { href: "/visit", label: "Visit" },
  { href: "/about", label: "About" },
];

const MOBILE_DOCK = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "3D Map", icon: Box },
  { href: "/outlets", label: "Outlets", icon: Utensils },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/leasing", label: "Leasing", icon: Compass },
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
    <>
      <header className="sticky top-0 z-50 border-b border-[#F2E8D8]/12 bg-[#40100F]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-[#F2E8D8] focus-visible:outline-[#E6AB3C] sm:gap-3"
            aria-label="THE TERMINAL Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6AB3C]/45 bg-[#761E1A] p-1.5 text-[#F2E8D8] transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9">
              <svg viewBox="0 0 120 120" fill="none" className="h-full w-full" aria-hidden="true">
                <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="7" />
                <path d="M 24 32 H 96 L 88 43 H 66 V 104 H 54 V 43 H 32 Z" fill="currentColor" />
                <path d="M 28 49 H 48 V 59 H 39 V 96 H 28 Z" fill="currentColor" />
                <path d="M 72 49 H 92 V 96 H 81 V 59 H 72 Z" fill="currentColor" />
              </svg>
            </span>
            <div className="leading-none">
              <span className="block text-xs font-bold tracking-[0.22em] text-[#F2E8D8] sm:text-sm">
                THE TERMINAL
              </span>
              <span className="mt-0.5 block font-mono text-[9px] tracking-[0.24em] text-[#E6AB3C] sm:text-[10px]">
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
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#F2E8D8]/20 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F2E8D8]/80 transition hover:border-[#E6AB3C] hover:text-[#E6AB3C]"
            >
              {reducedMotion ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
              {reducedMotion ? "Calm Mode" : "Motion On"}
            </button>

            <Link
              href="/leasing"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E6AB3C] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#211D1A] transition hover:bg-[#f0bc58]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Leasing
            </Link>
          </div>

          {/* Mobile compact actions + menu trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              aria-pressed={reducedMotion}
              aria-label={reducedMotion ? "Calm Mode enabled" : "Motion enabled"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#F2E8D8]/20 bg-[#2A0B0A]/60 text-[#E6AB3C] transition active:scale-95"
            >
              {reducedMotion ? <Eye className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-xl border border-[#F2E8D8]/25 bg-[#2A0B0A]/60 text-[#F2E8D8] transition active:scale-95"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-[#F2E8D8]/15 bg-[#340C0B] px-4 pb-6 pt-3 lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-[46px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-[0.14em] transition ${
                      active ? "bg-[#E6AB3C]/15 text-[#E6AB3C]" : "text-[#F2E8D8] hover:bg-[#40100F]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[#E6AB3C]/80">→</span>
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#F2E8D8]/12 pt-3">
                <Link
                  href="/leasing"
                  className="flex min-h-[46px] items-center justify-center rounded-xl bg-[#E6AB3C] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#211D1A]"
                >
                  Commercial Leasing
                </Link>
                <Link
                  href="/contact"
                  className="flex min-h-[46px] items-center justify-center rounded-xl border border-[#F2E8D8]/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F2E8D8]"
                >
                  Contact Concierge
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Phone-Centric Floating Thumb-Zone Dock */}
      <nav
        aria-label="Mobile Quick Dock"
        className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-[#E6AB3C]/30 bg-[#1B1715]/92 px-1.5 py-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.6)] backdrop-blur-lg lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_DOCK.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-medium tracking-wide transition duration-150 active:scale-95 ${
                  active
                    ? "bg-[#E6AB3C] font-bold text-[#211D1A] shadow-sm"
                    : "text-[#F2E8D8]/75 hover:bg-[#2A231F] hover:text-[#F2E8D8]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
