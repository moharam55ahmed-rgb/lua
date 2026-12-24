import type { Metadata } from "next";
import { getRelatedVehicles, getVehicleBySlug } from "@/data/vehicles";
import { SITE } from "@/data/site";
import { getServerBootstrap, getServerVehicle } from "@/lib/serverBootstrap";
import { getServerSeoData, mergeSeoSettings } from "@/lib/seo";
import { CATEGORY_LABELS } from "@/lib/utils";
import { VehicleDetailContent } from "@/components/sections/VehicleDetailContent";
import type { Vehicle } from "@/types";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function resolveServerVehicle(slug: string): Promise<{
  vehicle: Vehicle | null;
  related: Vehicle[];
}> {
  // Always read live database FIRST so Admin Dashboard edits (including SEO) take priority
  const live = await getServerVehicle(slug);
  if (live.vehicle) {
    return live;
  }

  // Fallback to built-in seed only if the backend is unreachable or vehicle is missing
  const staticMatch = getVehicleBySlug(slug);
  if (staticMatch) {
    return {
      vehicle: staticMatch,
      related: getRelatedVehicles(staticMatch, 3),
    };
  }

  return { vehicle: null, related: [] };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [{ vehicle }, bootstrap] = await Promise.all([
    resolveServerVehicle(slug),
    getServerBootstrap(),
  ]);

  const seoData = bootstrap
    ? {
        seo: mergeSeoSettings(bootstrap.seo),
        siteName: bootstrap.site?.name || SITE.name,
        siteUrl:
          mergeSeoSettings(bootstrap.seo).global.siteUrl ||
          bootstrap.site?.url ||
          SITE.url,
      }
    : await getServerSeoData();

  const { seo, siteName, siteUrl } = seoData;

  if (!vehicle) {
    return { title: `تفاصيل السيارة | ${siteName}` };
  }

  const vSeo = vehicle.seo;
  const customTitle = vSeo?.metaTitleAr?.trim() || "";
  const rawTitle =
    customTitle || `${vehicle.name} — ${CATEGORY_LABELS[vehicle.category]}`;
  const isAbsoluteTitle =
    customTitle !== "" &&
    (customTitle.includes("|") ||
      customTitle.includes("لوا") ||
      /lua/i.test(customTitle));

  const description =
    vSeo?.metaDescriptionAr?.trim() ||
    `${vehicle.tagline} استأجر ${vehicle.name} من ${siteName} ابتداءً من ${vehicle.pricePerDay} ر.س يوميًا.`;
  const ogImage = vSeo?.ogImage?.trim() || vehicle.image;
  const canonical =
    vSeo?.canonicalUrl?.trim() ||
    `${siteUrl.replace(/\/$/, "")}/fleet/${vehicle.slug}`;
  const allowIndex = seo.global.allowIndexing && !vSeo?.noIndex;
  const keywords = vSeo?.keywords
    ? vSeo.keywords
        .split(/[,،]/)
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined;

  return {
    title: isAbsoluteTitle ? { absolute: rawTitle } : rawTitle,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      title: rawTitle,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1536, height: 1024, alt: vehicle.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: rawTitle,
      description,
      images: [ogImage],
    },
    robots: {
      index: allowIndex,
      follow: allowIndex,
    },
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { vehicle, related } = await resolveServerVehicle(slug);

  return (
    <VehicleDetailContent
      slug={slug}
      initialVehicle={vehicle}
      initialRelated={related}
    />
  );
}
