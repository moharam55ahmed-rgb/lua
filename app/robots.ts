import type { MetadataRoute } from "next";
import { getServerSeoData } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo, siteUrl } = await getServerSeoData();
  const baseUrl = siteUrl.replace(/\/$/, "");

  if (!seo.global.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap: `${baseUrl}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
