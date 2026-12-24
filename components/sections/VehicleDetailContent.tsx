"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Cog,
  Compass,
  DoorOpen,
  Fuel,
  Gauge,
  Info,
  Scale,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import type { Vehicle, VehicleEnTranslation, VehicleRatingBundle } from "@/types";
import { fetchVehicle } from "@/lib/api";
import { buildVehicleJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Vehicle360Viewer } from "@/components/sections/Vehicle360Viewer";
import { VehicleBookingBox } from "@/components/sections/VehicleBookingBox";
import { VehicleReviews } from "@/components/sections/VehicleReviews";
import { VehicleCard } from "@/components/VehicleCard";
import { PaymentBadges } from "@/components/PaymentBadges";
import {
  AVAILABILITY_META,
  cn,
  formatCurrency,
  getCategoryLabel,
} from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";

interface VehicleDetailContentProps {
  slug: string;
  initialVehicle: Vehicle | null;
  initialRelated: Vehicle[];
}

export function VehicleDetailContent({
  slug,
  initialVehicle,
  initialRelated,
}: VehicleDetailContentProps) {
  const { locale, isEn } = useLanguage();
  const { isSelected, toggle } = useCompare();
  const { site, vehicles, vehiclesEn, seo, getVehicleReviews } = useSiteData();

  const [fetched, setFetched] = useState<{
    vehicle: Vehicle | null;
    en?: VehicleEnTranslation;
    reviewBundle?: VehicleRatingBundle;
    related?: Vehicle[];
    tried: boolean;
  }>({ vehicle: null, tried: false });

  const liveVehicle = useMemo(
    () => vehicles.find((v) => v.slug === slug) ?? null,
    [vehicles, slug]
  );

  const vehicle = liveVehicle ?? fetched.vehicle ?? initialVehicle;
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !vehicle?.colors?.length) return;
    const sp = new URLSearchParams(window.location.search);
    const paramColor = (sp.get("color") || "").trim();
    if (!paramColor) return;
    const matched = vehicle.colors.find(
      (c) => c.id === paramColor || c.name === paramColor || c.nameEn === paramColor
    );
    if (matched) {
      setSelectedColorId(matched.id);
    }
  }, [vehicle?.slug, vehicle?.colors]);

  useEffect(() => {
    if (!vehicle) return;
    const vSeo = vehicle.seo;
    const customTitle = isEn
      ? vSeo?.metaTitleEn?.trim() || vSeo?.metaTitleAr?.trim() || ""
      : vSeo?.metaTitleAr?.trim() || "";
    const siteLabel = isEn ? site.englishName : site.name;
    const nextTitle = customTitle
      ? customTitle.includes("|") ||
        customTitle.includes("لوا") ||
        /lua/i.test(customTitle)
        ? customTitle
        : `${customTitle} | ${siteLabel}`
      : `${vehicle.name} — ${getCategoryLabel(vehicle.category, locale)} | ${siteLabel}`;
    document.title = nextTitle;

    const nextDesc =
      (isEn
        ? vSeo?.metaDescriptionEn?.trim() || vSeo?.metaDescriptionAr?.trim()
        : vSeo?.metaDescriptionAr?.trim()) || "";
    if (nextDesc) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", nextDesc);
      }
    }
  }, [vehicle, isEn, locale, site.name, site.englishName]);

  useEffect(() => {
    if (liveVehicle || initialVehicle || fetched.tried) return;
    let active = true;
    fetchVehicle(slug)
      .then((res) => {
        if (!active) return;
        setFetched({
          vehicle: res.vehicle,
          en: res.en,
          reviewBundle: res.reviewBundle,
          related: res.related,
          tried: true,
        });
      })
      .catch(() => {
        if (!active) return;
        setFetched((prev) => ({ ...prev, tried: true }));
      });
    return () => {
      active = false;
    };
  }, [slug, liveVehicle, initialVehicle, fetched.tried]);

  const related = useMemo(() => {
    if (!vehicle) return fetched.related ?? initialRelated;
    if (vehicles.length > 1) {
      const sameCat = vehicles.filter(
        (v) => v.slug !== vehicle.slug && v.category === vehicle.category
      );
      const others = vehicles.filter(
        (v) => v.slug !== vehicle.slug && v.category !== vehicle.category
      );
      return [...sameCat, ...others].slice(0, 3);
    }
    return fetched.related ?? initialRelated;
  }, [vehicles, vehicle, fetched.related, initialRelated]);

  if (!vehicle) {
    return (
      <section className="lua-section pt-28 pb-24">
        <div className="lua-container text-center max-w-lg mx-auto">
          <p className="text-xl font-bold text-[#321537] mb-2">
            {fetched.tried
              ? isEn
                ? "Vehicle not found"
                : "السيارة غير موجودة"
              : isEn
              ? "Loading vehicle details..."
              : "جاري تحميل بيانات السيارة..."}
          </p>
          <p className="text-sm text-[#6c5c71] mb-6">
            {fetched.tried
              ? isEn
                ? "This vehicle may have been removed or is temporarily unavailable."
                : "قد تكون هذه السيارة غير متاحة حاليًا في الأسطول."
              : isEn
              ? "Please wait a moment..."
              : "يرجى الانتظار لحظة..."}
          </p>
          <Link href="/fleet" className="lua-btn lua-btn--primary">
            {isEn ? "Browse Full Fleet" : "تصفح الأسطول الكامل"}
          </Link>
        </div>
      </section>
    );
  }

  const compared = isSelected(vehicle.slug);

  const avail = AVAILABILITY_META[vehicle.availability];
  const en = vehiclesEn[vehicle.slug] ?? fetched.en;
  const reviewBundle = fetched.reviewBundle ?? getVehicleReviews(vehicle.slug);

  const galleryImages = vehicle.gallery.map((img, i) => ({
    ...img,
    caption: isEn && en?.captions[i] ? en.captions[i] : img.caption,
  }));

  const colorOptions = vehicle.colors ?? [];
  const selectedColor = selectedColorId
    ? colorOptions.find((c) => c.id === selectedColorId) ?? null
    : null;

  const vehicleJsonLd = buildVehicleJsonLd(
    vehicle,
    reviewBundle,
    seo.global.siteUrl || site.url
  );

  const bodyText = (isEn && en ? en.body : vehicle.body).trim();
  const transmissionText = (
    isEn && en ? en.transmission : vehicle.specs.transmission
  ).trim();
  const fuelText = (isEn && en ? en.fuel : vehicle.specs.fuel).trim();
  const engineText = (isEn && en ? en.engine : vehicle.specs.engine).trim();
  const powerText = (isEn && en ? en.power : vehicle.specs.power).trim();
  const driveText = (isEn && en ? en.drive : vehicle.specs.drive).trim();

  const quickHighlights = [
    {
      label: isEn ? "Type" : "النوع",
      value: bodyText
        ? `${getCategoryLabel(vehicle.category, locale)} • ${bodyText}`
        : getCategoryLabel(vehicle.category, locale),
    },
    ...(transmissionText
      ? [{ label: isEn ? "Transmission" : "ناقل الحركة", value: transmissionText }]
      : []),
    ...(vehicle.specs.seats > 0
      ? [
          {
            label: isEn ? "Seats" : "المقاعد",
            value: isEn
              ? `${vehicle.specs.seats} Passengers`
              : `${vehicle.specs.seats} ركاب`,
          },
        ]
      : []),
    ...(vehicle.specs.luggage > 0
      ? [
          {
            label: isEn ? "Luggage" : "الحقائب",
            value: isEn
              ? `${vehicle.specs.luggage} Large Bags`
              : `${vehicle.specs.luggage} حقائب كبيرة`,
          },
        ]
      : []),
  ];

  const specItems = [
    ...(vehicle.specs.year > 0
      ? [
          {
            icon: Calendar,
            label: isEn ? "Model Year" : "الموديل",
            value: String(vehicle.specs.year),
          },
        ]
      : []),
    ...(vehicle.specs.seats > 0
      ? [
          {
            icon: Users,
            label: isEn ? "Seats" : "المقاعد",
            value: isEn
              ? `${vehicle.specs.seats} Passengers`
              : `${vehicle.specs.seats} ركاب`,
          },
        ]
      : []),
    ...(vehicle.specs.doors > 0
      ? [
          {
            icon: DoorOpen,
            label: isEn ? "Doors" : "الأبواب",
            value: isEn
              ? `${vehicle.specs.doors} Doors`
              : `${vehicle.specs.doors} أبواب`,
          },
        ]
      : []),
    ...(vehicle.specs.luggage > 0
      ? [
          {
            icon: Briefcase,
            label: isEn ? "Luggage" : "الحقائب",
            value: isEn
              ? `${vehicle.specs.luggage} Bags`
              : `${vehicle.specs.luggage} حقائب`,
          },
        ]
      : []),
    ...(transmissionText
      ? [{ icon: Cog, label: isEn ? "Transmission" : "ناقل الحركة", value: transmissionText }]
      : []),
    ...(fuelText
      ? [{ icon: Fuel, label: isEn ? "Fuel" : "الوقود", value: fuelText }]
      : []),
    ...(engineText
      ? [{ icon: Gauge, label: isEn ? "Engine" : "المحرك", value: engineText }]
      : []),
    ...(powerText
      ? [{ icon: Zap, label: isEn ? "Power" : "القوة", value: powerText }]
      : []),
    ...(driveText
      ? [{ icon: Compass, label: isEn ? "Drivetrain" : "نظام الدفع", value: driveText }]
      : []),
    ...(bodyText
      ? [{ icon: Car, label: isEn ? "Body Type" : "نوع الهيكل", value: bodyText }]
      : []),
  ];

  const description = (isEn && en ? en.description : vehicle.description).filter(
    (p) => p.trim() !== ""
  );
  const features = (isEn && en ? en.features : vehicle.features).filter(
    (f) => f.trim() !== ""
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleJsonLd) }}
      />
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
        backgroundImage={site.assets.hero}
      />

      <section className="lua-section pt-8 sm:pt-10">
        <div className="lua-container">
          {/* Top 360° Interactive Showroom & Overlapping Thumbnails */}
          <Vehicle360Viewer
            vehicleName={vehicle.name}
            studioImage={vehicle.image}
            studioAlt={vehicle.alt}
            gallery={galleryImages}
            frames360={vehicle.frames360}
            showcase360={vehicle.showcase360}
            features={features}
            overridePhoto={
              selectedColor?.image
                ? {
                    src: selectedColor.image,
                    caption: isEn
                      ? selectedColor.nameEn || selectedColor.name
                      : selectedColor.name,
                    alt: `${vehicle.name} — ${selectedColor.name}`,
                  }
                : null
            }
            overrideKey={selectedColor?.id ?? null}
          />

          {/* Main 2-Column Details + Sticky Cost Receipt */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-8 items-start">
            {/* Left/Start Main White Card (matching reference Image 1) */}
            <div className="rounded-[18px] bg-white border border-[rgba(50,21,55,0.1)] shadow-[0_18px_50px_-34px_rgba(50,21,55,0.28)] p-6 sm:p-8 space-y-8 min-w-0">
              {/* Title + Stars + Price Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[rgba(50,21,55,0.08)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                        avail.badgeClass
                      )}
                    >
                      <span
                        className={cn("w-2 h-2 rounded-full", avail.dotClass)}
                        aria-hidden="true"
                      />
                      {isEn ? avail.labelEn : avail.label}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#f6f3f7] text-[#321537]">
                      <bdi dir="ltr">{vehicle.make}</bdi> •{" "}
                      <bdi dir="ltr">{vehicle.model}</bdi>
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#321537]">
                    <bdi dir="ltr">{vehicle.name}</bdi>
                  </h2>

                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-2 mt-1.5 text-sm hover:opacity-80 transition-opacity"
                  >
                    <span className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-[#f9cc10] text-[#f9cc10]"
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                    <span className="font-bold text-[#321537]">
                      {reviewBundle.rating.toFixed(1)}
                    </span>
                    <span className="text-[#6c5c71]">
                      ({reviewBundle.count}{" "}
                      {isEn ? "Reviews" : "تقييم"})
                    </span>
                  </a>
                </div>

                <div className="text-end">
                  <p className="text-3xl font-bold text-[#823690] leading-none">
                    {formatCurrency(vehicle.pricePerDay, locale)}
                    <span className="text-sm font-medium text-[#6c5c71]">
                      /{isEn ? "day" : "يوم"}
                    </span>
                  </p>
                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => toggle(vehicle.slug)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer",
                        compared
                          ? "bg-[#321537] text-[#f9cc10] border-[#321537]"
                          : "bg-[#f6f3f7] text-[#321537] border-[rgba(50,21,55,0.12)] hover:border-[#823690]"
                      )}
                    >
                      {compared ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {compared
                          ? isEn
                            ? "Added to Compare"
                            : "مضافة للمقارنة"
                          : isEn
                          ? "Compare"
                          : "إضافة للمقارنة"}
                      </span>
                    </button>
                    <Link
                      href={`/compare?cars=${vehicle.slug}`}
                      className="text-xs font-semibold text-[#823690] underline"
                    >
                      {isEn ? "Compare page" : "صفحة المقارنة"}
                    </Link>
                  </div>
                </div>
              </div>

              {/* 4 Quick Spec Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {quickHighlights.map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.07)] text-center"
                  >
                    <p className="text-[11px] font-medium text-[#6c5c71] mb-1">
                      {item.label}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#231327]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Available Colors Selector */}
              {colorOptions.length > 0 && (
                <div className="pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-[#321537]">
                      {isEn ? "Available Colors" : "الألوان المتوفرة"}
                    </h3>
                    {selectedColor && (
                      <span className="text-xs font-semibold text-[#823690]">
                        {isEn
                          ? selectedColor.nameEn || selectedColor.name
                          : selectedColor.name}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {colorOptions.map((c) => {
                      const active = selectedColor?.id === c.id;
                      const label = isEn ? c.nameEn || c.name : c.name;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedColorId(c.id)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-bold transition-all cursor-pointer",
                            active
                              ? "border-[#321537] bg-[#f6eef8] text-[#321537] ring-2 ring-[#823690]/25"
                              : "border-[rgba(50,21,55,0.14)] bg-white text-[#321537] hover:border-[#823690]"
                          )}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: c.hex || "#111827" }}
                          />
                          <span>{label}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#823690]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Description */}
              {description.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-[#321537] mb-3">
                    {isEn ? "Description" : "نظرة عامة على السيارة"}
                  </h2>
                  <div className="space-y-3 text-[#6c5c71] leading-[1.9] text-[15.5px]">
                    {description.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Features */}
              {features.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-[#321537] mb-4">
                    {isEn ? "Key Features" : "التجهيزات والمزايا"}
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 p-3 rounded-[10px] bg-[#f7f6f8]/70 border border-[rgba(50,21,55,0.08)] text-sm text-[#231327]"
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
              )}

              {/* Full Technical Specifications */}
              {specItems.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-[#321537] mb-4">
                    {isEn ? "Technical Specifications" : "المواصفات الفنية الكاملة"}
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
              )}

              {/* Payment Gateways */}
              <PaymentBadges />

              {/* Rental Terms */}
              <div className="p-5 sm:p-6 rounded-[14px] bg-[#f6f3f7] border border-[rgba(50,21,55,0.08)]">
                <h2 className="text-lg font-bold text-[#321537] mb-4 flex items-center gap-2">
                  <Shield
                    className="w-5 h-5 text-[#823690]"
                    aria-hidden="true"
                  />
                  {isEn ? "Rental Terms & Info" : "معلومات وشروط التأجير"}
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {vehicle.dailyKm > 0 && (
                    <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                      <dt className="text-[#6c5c71]">
                        {isEn ? "Daily Mileage Limit" : "الحد اليومي للكيلومترات"}
                      </dt>
                      <dd className="font-semibold text-[#231327]">
                        {vehicle.dailyKm} {isEn ? "km / day" : "كم / يوم"}
                      </dd>
                    </div>
                  )}
                  {vehicle.deposit > 0 && (
                    <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                      <dt className="text-[#6c5c71]">
                        {isEn ? "Refundable Deposit" : "مبلغ الضمان المسترد"}
                      </dt>
                      <dd className="font-semibold text-[#231327]">
                        {formatCurrency(vehicle.deposit, locale)}
                      </dd>
                    </div>
                  )}
                  {vehicle.minAge > 0 && (
                    <div className="flex justify-between py-2 border-b border-[rgba(50,21,55,0.08)]">
                      <dt className="text-[#6c5c71]">
                        {isEn ? "Minimum Age" : "الحد الأدنى للعمر"}
                      </dt>
                      <dd className="font-semibold text-[#231327]">
                        {vehicle.minAge} {isEn ? "years" : "عامًا"}
                      </dd>
                    </div>
                  )}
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
                      ? "Rates shown exclude 15% VAT until calculated in the cost receipt. Final availability is confirmed by our reservations team."
                      : "تُحسب ضريبة القيمة المضافة (15%) مباشرة في ملخص التكلفة الجانبي، ويؤكد فريق لوا التوفر النهائي عند الحجز."}
                  </span>
                </p>
              </div>

              {/* Customer Reviews directly under Vehicle Details (matching reference Image 1) */}
              <VehicleReviews slug={vehicle.slug} vehicleName={vehicle.name} />
            </div>

            {/* Right/End Sticky Cost Receipt Card */}
            <VehicleBookingBox vehicle={vehicle} selectedColor={selectedColor} />
          </div>
        </div>
      </section>

      {/* Related Vehicles */}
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
