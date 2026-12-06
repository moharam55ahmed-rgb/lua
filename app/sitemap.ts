import type { MetadataRoute } from "next";
import { VEHICLES } from "@/data/vehicles";
import { API_BASE_URL } from "@/lib/api";
import { getServerSeoData } from "@/lib/seo";
import type { SeoPageKey, Vehicle } from "@/types";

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

async function getLiveVehicles(): Promise<Vehicle[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${API_BASE_URL}/vehicles`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { vehicles?: Vehicle[] };
      if (Array.isArray(json.vehicles) && json.vehicles.length > 0) {
        return json.vehicles;
      }
    }
  } catch {
    // static fallback
  }
  return VEHICLES;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ seo, siteUrl }, vehicles] = await Promise.all([
    getServerSeoData(),
    getLiveVehicles(),
  ]);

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
