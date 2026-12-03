"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Compass, Menu, X, Eye, Sparkles, Home, Box, Utensils, CalendarDays } from "lucide-react";
import { useTerminalStore } from "@/stores/useTerminalStore";

const NAV_LINKS = [
  { href: "/outlets", label: "Outlets" },
  { href: "/explore", label: "3D Map" },
  { href: "/events", label: "Events" },
  { href: "/amenities", label: "Amenities" },
  { href: "/visit", label: "Visit" },
  { href: "/about", label: "About" },
];

const MOBILE_DOCK = [
  { href: "/", label: "Home", icon: Home },
  { href: "/outlets", label: "Outlets", icon: Utensils },
  { href: "/explore", label: "3D Map", icon: Box },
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
      <header className="sticky top-0 z-50 border-b border-[#EEF2F8]/10 bg-[#120919]/88 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-[#EEF2F8] focus-visible:outline-[#F2A72C] sm:gap-3"
            aria-label="THE TERMINAL Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD5F2]/35 bg-[#21132D] p-1.5 text-[#EEF2F8] transition-transform duration-200 group-hover:scale-105 group-hover:border-[#F2A72C] sm:h-9 sm:w-9">
              <svg viewBox="0 0 120 120" fill="none" className="h-full w-full" aria-hidden="true">
                <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="7" />
                <path d="M 24 32 H 96 L 88 43 H 66 V 104 H 54 V 43 H 32 Z" fill="currentColor" />
                <path d="M 28 49 H 48 V 59 H 39 V 96 H 28 Z" fill="currentColor" />
                <path d="M 72 49 H 92 V 96 H 81 V 59 H 72 Z" fill="currentColor" />
              </svg>
            </span>
            <div className="leading-none">
              <span className="block text-xs font-bold tracking-[0.22em] text-[#EEF2F8] sm:text-sm">
                THE TERMINAL
              </span>
              <span className="mt-0.5 block font-mono text-[9px] tracking-[0.24em] text-[#DFD5F2] sm:text-[10px]">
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
                      ? "text-[#F2A72C] underline decoration-[#F2A72C] decoration-2 underline-offset-8"
                      : "text-[#EEF2F8]/80 hover:text-[#DFD5F2]"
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
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EEF2F8]/18 bg-[#21132D]/60 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#DFD5F2] transition hover:border-[#F2A72C] hover:text-[#F2A72C]"
            >
              {reducedMotion ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5 text-[#F2A72C]" aria-hidden="true" />}
              {reducedMotion ? "Calm Mode" : "Motion On"}
            </button>

            <Link
              href="/leasing"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#F2A72C] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#140A1C] transition hover:bg-[#ffba47]"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Leasing
            </Link>
          </div>

          {/* Mobile compact controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              aria-pressed={reducedMotion}
              aria-label={reducedMotion ? "Calm Mode enabled" : "Motion enabled"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#EEF2F8]/15 bg-[#21132D]/75 text-[#F2A72C] transition active:scale-95"
            >
              {reducedMotion ? <Eye className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full border border-[#EEF2F8]/20 bg-[#21132D]/75 text-[#EEF2F8] transition active:scale-95"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-[#EEF2F8]/10 bg-[#170D20]/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-[46px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-[0.14em] transition ${
                      active ? "bg-[#F2A72C]/15 text-[#F2A72C]" : "text-[#EEF2F8] hover:bg-[#21132D]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[#DFD5F2]">→</span>
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#EEF2F8]/10 pt-3">
                <Link
                  href="/leasing"
                  className="flex min-h-[46px] items-center justify-center rounded-full bg-[#F2A72C] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#140A1C]"
                >
                  Leasing Bays
                </Link>
                <Link
                  href="/contact"
                  className="flex min-h-[46px] items-center justify-center rounded-full border border-[#EEF2F8]/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF2F8]"
                >
                  Contact
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Phone-First Floating Obsidian-Glass Bottom Station Dock */}
      <nav
        aria-label="Mobile Quick Dock"
        className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-[#DFD5F2]/22 bg-[#140A1C]/90 px-1.5 py-1.5 shadow-[0_16px_44px_rgba(4,1,8,0.75)] backdrop-blur-xl lg:hidden"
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
                    ? "bg-[#F2A72C] font-bold text-[#140A1C] shadow-sm"
                    : "text-[#AAB6CA] hover:bg-[#231431] hover:text-[#EEF2F8]"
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
