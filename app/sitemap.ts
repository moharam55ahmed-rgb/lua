import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";
import { VEHICLES } from "@/data/vehicles";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/fleet",
    "/compare",
    "/about",
    "/services",
    "/booking",
    "/contact",
    "/faq",
    "/terms",
    "/privacy",
  ];

  const now = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE.url}${route}`,
      lastModified: now,
      changeFrequency: (route === "" || route === "/fleet"
        ? "weekly"
        : "monthly") as "weekly" | "monthly",
      priority: route === "" ? 1 : route === "/fleet" || route === "/booking" ? 0.9 : 0.7,
    })),
    ...VEHICLES.map((v) => ({
      url: `${SITE.url}/fleet/${v.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
