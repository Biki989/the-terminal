import type { MetadataRoute } from "next";
import { OUTLETS } from "@/data/outlets";
import { TERMINAL_EVENTS } from "@/data/events";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/explore",
    "/outlets",
    "/events",
    "/amenities",
    "/visit",
    "/about",
    "/leasing",
    "/contact",
    "/privacy",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const outletRoutes = OUTLETS.map((o) => ({
    url: `${base}/outlets/${o.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const eventRoutes = TERMINAL_EVENTS.map((e) => ({
    url: `${base}/events/${e.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...staticRoutes, ...outletRoutes, ...eventRoutes];
}
