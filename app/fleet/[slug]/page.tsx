import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Briefcase,
  Calendar,
  Car,
  CheckCircle2,
  Cog,
  Compass,
  DoorOpen,
  Fuel,
  Gauge,
  Info,
  Shield,
  Users,
  Zap,
} from "lucide-react";
import {
  VEHICLES,
  getRelatedVehicles,
  getVehicleBySlug,
} from "@/data/vehicles";
import { PageHero } from "@/components/PageHero";
import { VehicleGallery } from "@/components/sections/VehicleGallery";
import { VehicleBookingBox } from "@/components/sections/VehicleBookingBox";
import { VehicleCard } from "@/components/VehicleCard";
import {
  AVAILABILITY_META,
  CATEGORY_LABELS,
  cn,
  formatCurrency,
} from "@/lib/utils";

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
      images: [{ url: vehicle.image, width: 1536, height: 1024, alt: vehicle.alt }],
    },
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const related = getRelatedVehicles(vehicle, 3);
  const avail = AVAILABILITY_META[vehicle.availability];

  const specItems = [
    { icon: Calendar, label: "الموديل", value: String(vehicle.specs.year) },
    { icon: Users, label: "المقاعد", value: `${vehicle.specs.seats} ركاب` },
    { icon: DoorOpen, label: "الأبواب", value: `${vehicle.specs.doors} أبواب` },
    { icon: Briefcase, label: "الحقائب", value: `${vehicle.specs.luggage} حقائب` },
    { icon: Cog, label: "ناقل الحركة", value: vehicle.specs.transmission },
    { icon: Fuel, label: "الوقود", value: vehicle.specs.fuel },
    { icon: Gauge, label: "المحرك", value: vehicle.specs.engine },
    { icon: Zap, label: "القوة", value: vehicle.specs.power },
    { icon: Compass, label: "نظام الدفع", value: vehicle.specs.drive },
    { icon: Car, label: "نوع الهيكل", value: vehicle.body },
  ];

  return (
    <>
      <PageHero
        eyebrow={CATEGORY_LABELS[vehicle.category]}
        title={vehicle.name}
        description={vehicle.tagline}
        breadcrumbs={[
          { label: "أسطولنا", href: "/fleet" },
          { label: vehicle.name },
        ]}
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-10 items-start">
            {/* Main content */}
            <div className="space-y-10 min-w-0">
              {/* Availability & quick meta */}
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border",
                    avail.badgeClass
                  )}
                >
                  <span
                    className={cn("w-2 h-2 rounded-full", avail.dotClass)}
                    aria-hidden="true"
                  />
                  {avail.label}
                </span>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#f6f3f7] text-[#321537]">
                  <bdi dir="ltr">{vehicle.make}</bdi> • <bdi dir="ltr">{vehicle.model}</bdi>
                </span>
                {vehicle.chauffeurAvailable && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#f6eef8] text-[#823690]">
                    متاحة مع سائق محترف
                  </span>
                )}
              </div>

              {/* Gallery */}
              <VehicleGallery
                images={vehicle.gallery}
                vehicleName={vehicle.name}
              />

              {/* Description */}
              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-3">
                  نظرة عامة على السيارة
                </h2>
                <div className="space-y-3 text-[#6c5c71] leading-[1.9] text-[16px]">
                  {vehicle.description.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Specifications */}
              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-4">
                  المواصفات الفنية
                </h2>
                <dl className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {specItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="p-3.5 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)]"
                      >
                        <Icon
                          className="w-5 h-5 text-[#823690] mb-2"
                          aria-hidden="true"
                        />
                        <dt className="text-xs text-[#6c5c71]">{item.label}</dt>
                        <dd className="text-sm font-bold text-[#231327] mt-0.5">
                          {item.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>

              {/* Features */}
              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-4">
                  التجهيزات والمزايا
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vehicle.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-white border border-[rgba(50,21,55,0.09)] text-sm text-[#231327]"
                    >
                      <CheckCircle2
                        className="w-[18px] h-[18px] text-[#823690] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Rental terms summary */}
              <div className="p-6 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)]">
                <h2 className="text-xl font-bold text-[#321537] mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#823690]" aria-hidden="true" />
                  معلومات وشروط التأجير
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">الحد اليومي للكيلومترات</dt>
                    <dd className="font-semibold text-[#231327]">
                      {vehicle.dailyKm} كم / يوم
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">مبلغ الضمان المسترد</dt>
                    <dd className="font-semibold text-[#231327]">
                      {formatCurrency(vehicle.deposit)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">الحد الأدنى للعمر</dt>
                    <dd className="font-semibold text-[#231327]">
                      {vehicle.minAge} عامًا
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">التأمين</dt>
                    <dd className="font-semibold text-[#231327]">
                      أساسي مشمول + خيار شامل
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 flex items-start gap-2 text-xs text-[#6c5c71]">
                  <Info
                    className="w-4 h-4 text-[#823690] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    الأسعار المعروضة تقديرية ولا تشمل ضريبة القيمة المضافة (15%)،
                    ويؤكد فريق لوا السعر النهائي والتوفر عند إتمام الحجز.
                  </span>
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <VehicleBookingBox vehicle={vehicle} />
          </div>
        </div>
      </section>

      {/* Related Vehicles */}
      <section className="lua-section bg-[#f6f3f7]/60 border-t border-[rgba(50,21,55,0.08)]">
        <div className="lua-container">
          <div className="lua-section__head">
            <p className="lua-eyebrow">خيارات مشابهة</p>
            <h2 className="lua-section__title">سيارات أخرى قد تناسبك</h2>
          </div>
          <div className="lua-fleet__grid">
            {related.map((item) => (
              <VehicleCard key={item.slug} vehicle={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
