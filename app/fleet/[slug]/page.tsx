import type { Metadata } from "next";
import {
  VEHICLES,
  getRelatedVehicles,
  getVehicleBySlug,
} from "@/data/vehicles";
import { API_BASE_URL } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/utils";
import { VehicleDetailContent } from "@/components/sections/VehicleDetailContent";
import type { Vehicle } from "@/types";

export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return VEHICLES.map((v) => ({ slug: v.slug }));
}

async function resolveServerVehicle(slug: string): Promise<{
  vehicle: Vehicle | null;
  related: Vehicle[];
}> {
  const staticMatch = getVehicleBySlug(slug);
  if (staticMatch) {
    return {
      vehicle: staticMatch,
      related: getRelatedVehicles(staticMatch, 3),
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE_URL}/vehicles/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        vehicle?: Vehicle;
        related?: Vehicle[];
      };
      if (json.vehicle) {
        return {
          vehicle: json.vehicle,
          related: json.related ?? [],
        };
      }
    }
  } catch {
    // Fallback to client-side resolution via SiteDataProvider
  }

  return { vehicle: null, related: [] };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { vehicle } = await resolveServerVehicle(slug);
  if (!vehicle) {
    return { title: "تفاصيل السيارة | لوا لتأجير السيارات" };
  }

  return {
    title: `${vehicle.name} — ${CATEGORY_LABELS[vehicle.category]}`,
    description: `${vehicle.tagline} استأجر ${vehicle.name} من لوا لتأجير السيارات ابتداءً من ${vehicle.pricePerDay} ر.س يوميًا.`,
    openGraph: {
      title: `${vehicle.name} | لوا لتأجير السيارات`,
      description: vehicle.tagline,
      images: [
        { url: vehicle.image, width: 1536, height: 1024, alt: vehicle.alt },
      ],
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
