import type { MetadataRoute } from "next";
import { VEHICLES } from "@/data/vehicles";
import { SITE } from "@/data/site";
import { getServerBootstrap } from "@/lib/serverBootstrap";
import { getServerSeoData, mergeSeoSettings } from "@/lib/seo";
import type { SeoPageKey, Vehicle } from "@/types";

export const dynamic = "force-dynamic";

const PAGE_ROUTES: Array<{ key: SeoPageKey; path: string; freq: "weekly" | "monthly"; priority: number }> = [
  { key: "home", path: "", freq: "weekly", priority: 1.0 },
  { key: "fleet", path: "/fleet", freq: "weekly", priority: 0.9 },
  { key: "booking", path: "/booking", freq: "weekly", priority: 0.9 },
  { key: "services", path: "/services", freq: "monthly", priority: 0.8 },
  { key: "about", path: "/about", freq: "monthly", priority: 0.7 },
  { key: "compare", path: "/compare", freq: "monthly", priority: 0.7 },
  { key: "faq", path: "/faq", freq: "monthly", priority: 0.7 },
  { key: "contact", path: "/contact", freq: "monthly", priority: 0.7 },
  { key: "privacy", path: "/privacy", freq: "monthly", priority: 0.4 },
  { key: "terms", path: "/terms", freq: "monthly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const bootstrap = await getServerBootstrap();

  let seo;
  let siteUrl: string;
  let vehicles: Vehicle[];

  if (bootstrap) {
    seo = mergeSeoSettings(bootstrap.seo);
    siteUrl = seo.global.siteUrl || bootstrap.site?.url || SITE.url;
    vehicles =
      Array.isArray(bootstrap.vehicles) && bootstrap.vehicles.length > 0
        ? bootstrap.vehicles
        : VEHICLES;
  } else {
    const fallback = await getServerSeoData();
    seo = fallback.seo;
    siteUrl = fallback.siteUrl;
    vehicles = VEHICLES;
  }

  const baseUrl = siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticEntries = PAGE_ROUTES.filter(
    (item) => !seo.pages[item.key]?.noIndex
  ).map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: now,
    changeFrequency: item.freq,
    priority: item.priority,
  }));

  const vehicleEntries = vehicles
    .filter((v) => !v.seo?.noIndex)
    .map((v) => ({
      url: `${baseUrl}/fleet/${v.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  return [...staticEntries, ...vehicleEntries];
}
