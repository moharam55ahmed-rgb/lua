import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  VEHICLES,
  getRelatedVehicles,
  getVehicleBySlug,
} from "@/data/vehicles";
import { CATEGORY_LABELS } from "@/lib/utils";
import { VehicleDetailContent } from "@/components/sections/VehicleDetailContent";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return VEHICLES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) return { title: "السيارة غير موجودة" };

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
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const related = getRelatedVehicles(vehicle, 3);
  return <VehicleDetailContent vehicle={vehicle} related={related} />;
}
