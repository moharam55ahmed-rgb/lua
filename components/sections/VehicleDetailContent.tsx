"use client";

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
import type { Vehicle } from "@/types";
import { VEHICLE_EN } from "@/data/translations";
import { PageHero } from "@/components/PageHero";
import { VehicleGallery } from "@/components/sections/VehicleGallery";
import { VehicleBookingBox } from "@/components/sections/VehicleBookingBox";
import { VehicleCard } from "@/components/VehicleCard";
import { PaymentBadges } from "@/components/PaymentBadges";
import {
  AVAILABILITY_META,
  cn,
  formatCurrency,
  getCategoryLabel,
} from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface VehicleDetailContentProps {
  vehicle: Vehicle;
  related: Vehicle[];
}

export function VehicleDetailContent({
  vehicle,
  related,
}: VehicleDetailContentProps) {
  const { locale, isEn } = useLanguage();
  const avail = AVAILABILITY_META[vehicle.availability];
  const en = VEHICLE_EN[vehicle.slug];

  const galleryImages = vehicle.gallery.map((img, i) => ({
    ...img,
    caption: isEn && en?.captions[i] ? en.captions[i] : img.caption,
  }));

  const specItems = [
    {
      icon: Calendar,
      label: isEn ? "Model Year" : "الموديل",
      value: String(vehicle.specs.year),
    },
    {
      icon: Users,
      label: isEn ? "Seats" : "المقاعد",
      value: isEn
        ? `${vehicle.specs.seats} Passengers`
        : `${vehicle.specs.seats} ركاب`,
    },
    {
      icon: DoorOpen,
      label: isEn ? "Doors" : "الأبواب",
      value: isEn
        ? `${vehicle.specs.doors} Doors`
        : `${vehicle.specs.doors} أبواب`,
    },
    {
      icon: Briefcase,
      label: isEn ? "Luggage" : "الحقائب",
      value: isEn
        ? `${vehicle.specs.luggage} Bags`
        : `${vehicle.specs.luggage} حقائب`,
    },
    {
      icon: Cog,
      label: isEn ? "Transmission" : "ناقل الحركة",
      value: isEn && en ? en.transmission : vehicle.specs.transmission,
    },
    {
      icon: Fuel,
      label: isEn ? "Fuel" : "الوقود",
      value: isEn && en ? en.fuel : vehicle.specs.fuel,
    },
    {
      icon: Gauge,
      label: isEn ? "Engine" : "المحرك",
      value: isEn && en ? en.engine : vehicle.specs.engine,
    },
    {
      icon: Zap,
      label: isEn ? "Power" : "القوة",
      value: isEn && en ? en.power : vehicle.specs.power,
    },
    {
      icon: Compass,
      label: isEn ? "Drivetrain" : "نظام الدفع",
      value: isEn && en ? en.drive : vehicle.specs.drive,
    },
    {
      icon: Car,
      label: isEn ? "Body Type" : "نوع الهيكل",
      value: isEn && en ? en.body : vehicle.body,
    },
  ];

  const description = isEn && en ? en.description : vehicle.description;
  const features = isEn && en ? en.features : vehicle.features;

  return (
    <>
      <PageHero
        eyebrow={getCategoryLabel(vehicle.category, "ar")}
        eyebrowEn={getCategoryLabel(vehicle.category, "en")}
        title={vehicle.name}
        titleEn={vehicle.name}
        description={vehicle.tagline}
        descriptionEn={en?.tagline ?? vehicle.tagline}
        breadcrumbs={[
          { label: "أسطولنا", labelEn: "Our Fleet", href: "/fleet" },
          { label: vehicle.name, labelEn: vehicle.name },
        ]}
        backgroundImage="/images/site/hero.webp"
      />

      <section className="lua-section">
        <div className="lua-container">
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-10 items-start">
            <div className="space-y-10 min-w-0">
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
                  {isEn ? avail.labelEn : avail.label}
                </span>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#f6f3f7] text-[#321537]">
                  <bdi dir="ltr">{vehicle.make}</bdi> •{" "}
                  <bdi dir="ltr">{vehicle.model}</bdi>
                </span>
                {vehicle.chauffeurAvailable && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#f6eef8] text-[#823690]">
                    {isEn ? "Available with Chauffeur" : "متاحة مع سائق محترف"}
                  </span>
                )}
              </div>

              <VehicleGallery
                images={galleryImages}
                vehicleName={vehicle.name}
              />

              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-3">
                  {isEn ? "Vehicle Overview" : "نظرة عامة على السيارة"}
                </h2>
                <div className="space-y-3 text-[#6c5c71] leading-[1.9] text-[16px]">
                  {description.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-4">
                  {isEn ? "Technical Specifications" : "المواصفات الفنية"}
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

              <div>
                <h2 className="text-2xl font-bold text-[#321537] mb-4">
                  {isEn ? "Features & Equipment" : "التجهيزات والمزايا"}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {features.map((feat) => (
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

              <PaymentBadges />

              <div className="p-6 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)]">
                <h2 className="text-xl font-bold text-[#321537] mb-4 flex items-center gap-2">
                  <Shield
                    className="w-5 h-5 text-[#823690]"
                    aria-hidden="true"
                  />
                  {isEn ? "Rental Terms & Info" : "معلومات وشروط التأجير"}
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">
                      {isEn ? "Daily Mileage Limit" : "الحد اليومي للكيلومترات"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {vehicle.dailyKm} {isEn ? "km / day" : "كم / يوم"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">
                      {isEn ? "Refundable Deposit" : "مبلغ الضمان المسترد"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {formatCurrency(vehicle.deposit, locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">
                      {isEn ? "Minimum Age" : "الحد الأدنى للعمر"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {vehicle.minAge} {isEn ? "years" : "عامًا"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                    <dt className="text-[#6c5c71]">
                      {isEn ? "Insurance" : "التأمين"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {isEn
                        ? "Basic Included + Full Option"
                        : "أساسي مشمول + خيار شامل"}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 flex items-start gap-2 text-xs text-[#6c5c71]">
                  <Info
                    className="w-4 h-4 text-[#823690] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {isEn
                      ? "Rates shown exclude 15% VAT. Final price and availability are confirmed by our reservations team."
                      : "الأسعار المعروضة تقديرية ولا تشمل ضريبة القيمة المضافة (15%)، ويؤكد فريق لوا السعر النهائي والتوفر عند إتمام الحجز."}
                  </span>
                </p>
              </div>
            </div>

            <VehicleBookingBox vehicle={vehicle} />
          </div>
        </div>
      </section>

      <section className="lua-section bg-[#f6f3f7]/60 border-t border-[rgba(50,21,55,0.08)]">
        <div className="lua-container">
          <div className="lua-section__head">
            <p className="lua-eyebrow">
              {isEn ? "Similar Vehicles" : "خيارات مشابهة"}
            </p>
            <h2 className="lua-section__title">
              {isEn ? "You may also like" : "سيارات أخرى قد تناسبك"}
            </h2>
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
