"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Minus,
  RotateCw,
  Scale,
  Star,
} from "lucide-react";
import { cn, formatCurrency, getCategoryLabel } from "@/lib/utils";
import { PageHero } from "@/components/PageHero";
import { useLanguage } from "@/components/LanguageProvider";
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import type { Vehicle } from "@/types";

const DEFAULT_SLUGS = ["mercedes-s-class", "bmw-7-series", "gmc-yukon"];

export function CompareContent() {
  const { locale, isEn } = useLanguage();
  const { slugs: savedSlugs } = useCompare();
  const { vehicles, vehiclesEn, getVehicleReviews } = useSiteData();
  const params = useSearchParams();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  const initialSlots = useMemo(() => {
    const carsParam = params.get("cars");
    const parsed = carsParam
      ? carsParam
          .split(",")
          .map((s) => s.trim())
          .filter((s) => vehicles.some((v) => v.slug === s))
      : [];

    const seed =
      parsed.length > 0
        ? parsed
        : savedSlugs.length > 0
        ? savedSlugs
        : DEFAULT_SLUGS;

    const filled = [...seed];
    for (const fallback of DEFAULT_SLUGS) {
      if (filled.length >= 3) break;
      if (!filled.includes(fallback) && vehicles.some((v) => v.slug === fallback)) {
        filled.push(fallback);
      }
    }
    while (filled.length < 3) {
      const next = vehicles.find((v) => !filled.includes(v.slug));
      if (!next) break;
      filled.push(next.slug);
    }
    return filled.slice(0, 3);
  }, [params, savedSlugs, vehicles]);

  const [slots, setSlots] = useState<string[]>(initialSlots);
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const selectedVehicles = slots
    .map((slug) => vehicles.find((v) => v.slug === slug) ?? vehicles[0])
    .filter(Boolean)
    .slice(0, 3);

  const minDaily = Math.min(...selectedVehicles.map((v) => v.pricePerDay));

  const updateSlot = (index: number, nextSlug: string) => {
    setSlots((prev) => prev.map((s, idx) => (idx === index ? nextSlug : s)));
  };

  interface SpecRow {
    label: string;
    getValue: (v: Vehicle) => string | null;
  }

  const rows: SpecRow[] = [
    {
      label: isEn ? "Daily Rate" : "السعر اليومي",
      getValue: (v) =>
        v.pricePerDay > 0 ? formatCurrency(v.pricePerDay, locale) : null,
    },
    {
      label: isEn ? "Weekly Rate" : "السعر الأسبوعي",
      getValue: (v) =>
        v.pricePerWeek > 0 ? formatCurrency(v.pricePerWeek, locale) : null,
    },
    {
      label: isEn ? "Monthly Rate" : "السعر الشهري",
      getValue: (v) =>
        v.pricePerMonth > 0 ? formatCurrency(v.pricePerMonth, locale) : null,
    },
    {
      label: isEn ? "Customer Rating" : "تقييم العملاء",
      getValue: (v) => {
        const r = getVehicleReviews(v.slug);
        return r.count > 0 ? `${r.rating.toFixed(1)} ★ (${r.count})` : null;
      },
    },
    {
      label: isEn ? "Category" : "الفئة",
      getValue: (v) => getCategoryLabel(v.category, locale),
    },
    {
      label: isEn ? "Body Type" : "نوع الهيكل",
      getValue: (v) => {
        const val = (isEn ? vehiclesEn[v.slug]?.body ?? v.body : v.body).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Model Year" : "سنة الصنع",
      getValue: (v) => (v.specs.year > 0 ? String(v.specs.year) : null),
    },
    {
      label: isEn ? "Seats" : "عدد المقاعد",
      getValue: (v) =>
        v.specs.seats > 0
          ? isEn
            ? `${v.specs.seats} Seats`
            : `${v.specs.seats} مقاعد`
          : null,
    },
    {
      label: isEn ? "Luggage Capacity" : "سعة الحقائب",
      getValue: (v) =>
        v.specs.luggage > 0
          ? isEn
            ? `${v.specs.luggage} Bags`
            : `${v.specs.luggage} حقائب`
          : null,
    },
    {
      label: isEn ? "Engine" : "المحرك",
      getValue: (v) => {
        const val = (
          isEn ? vehiclesEn[v.slug]?.engine ?? v.specs.engine : v.specs.engine
        ).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Horsepower" : "القوة الحصانية",
      getValue: (v) => {
        const val = (
          isEn ? vehiclesEn[v.slug]?.power ?? v.specs.power : v.specs.power
        ).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Transmission" : "ناقل الحركة",
      getValue: (v) => {
        const val = (
          isEn
            ? vehiclesEn[v.slug]?.transmission ?? v.specs.transmission
            : v.specs.transmission
        ).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Drivetrain" : "نظام الدفع",
      getValue: (v) => {
        const val = (
          isEn ? vehiclesEn[v.slug]?.drive ?? v.specs.drive : v.specs.drive
        ).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Fuel Type" : "نوع الوقود",
      getValue: (v) => {
        const val = (
          isEn ? vehiclesEn[v.slug]?.fuel ?? v.specs.fuel : v.specs.fuel
        ).trim();
        return val || null;
      },
    },
    {
      label: isEn ? "Daily Mileage" : "الكيلومترات اليومية",
      getValue: (v) =>
        v.dailyKm > 0 ? `${v.dailyKm} ${isEn ? "km" : "كم"}` : null,
    },
    {
      label: isEn ? "Refundable Deposit" : "مبلغ الضمان",
      getValue: (v) => (v.deposit > 0 ? formatCurrency(v.deposit, locale) : null),
    },
    {
      label: isEn ? "Minimum Age" : "الحد الأدنى للعمر",
      getValue: (v) =>
        v.minAge > 0 ? `${v.minAge} ${isEn ? "years" : "عامًا"}` : null,
    },
    {
      label: isEn ? "Chauffeur Service" : "خدمة سائق محترف",
      getValue: (v) =>
        v.chauffeurAvailable
          ? isEn
            ? "Available"
            : "متوفرة"
          : isEn
          ? "Self-Drive Only"
          : "قيادة ذاتية فقط",
    },
  ];

  const populatedRows = rows.filter((row) =>
    selectedVehicles.some((v) => row.getValue(v) !== null)
  );

  const displayedRows = onlyDifferences
    ? populatedRows.filter((row) => {
        const vals = selectedVehicles.map((v) => row.getValue(v) ?? "—");
        return new Set(vals).size > 1;
      })
    : populatedRows;

  const hasAnyFeatures = selectedVehicles.some((v) => {
    const feats = isEn
      ? vehiclesEn[v.slug]?.features ?? v.features
      : v.features;
    return feats.some((f) => f.trim() !== "");
  });

  return (
    <>
      <PageHero
        eyebrow="مقارنة السيارات"
        eyebrowEn="Compare Vehicles"
        title="قارن بين سيارات أسطول لوا واختر الأنسب."
        titleEn="Compare LUA fleet vehicles side by side."
        description="قارن المواصفات الفنية، السعة، الأسعار اليومية والشهرية، وخيارات السائق بين أي 3 سيارات في الأسطول لاتخاذ القرار الأفضل لرحلتك."
        descriptionEn="Compare specs, seating capacity, daily and monthly rates, and chauffeur availability across up to 3 vehicles in our fleet."
        breadcrumbs={[
          { label: "أسطولنا", labelEn: "Our Fleet", href: "/fleet" },
          { label: "مقارنة السيارات", labelEn: "Compare" },
        ]}
        backgroundImage="/images/site/corporate.webp"
      />

      <section className="lua-section">
        <div className="lua-container">
          {/* Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#321537]">
              <Scale className="w-5 h-5 text-[#823690]" aria-hidden="true" />
              <span>
                {isEn
                  ? "Select up to 3 vehicles to compare"
                  : "اختر حتى 3 سيارات للمقارنة الفورية"}
              </span>
            </div>

            <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#f6f3f7] border border-[rgba(50,21,55,0.1)] text-sm font-medium text-[#321537] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(e) => setOnlyDifferences(e.target.checked)}
                className="w-4 h-4 accent-[#823690]"
              />
              <span>
                {isEn ? "Show Differences Only" : "إظهار الاختلافات فقط"}
              </span>
            </label>
          </div>

          {/* 3-Column Vehicle Cards Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            {selectedVehicles.map((vehicle, index) => {
              const isBestValue = vehicle.pricePerDay === minDaily;
              const rev = getVehicleReviews(vehicle.slug);

              return (
                <div
                  key={`${index}-${vehicle.slug}`}
                  className={cn(
                    "relative rounded-[16px] bg-white border p-5 transition-shadow",
                    isBestValue
                      ? "border-[#823690]/45 shadow-[0_20px_50px_-28px_rgba(130,54,144,0.35)]"
                      : "border-[rgba(50,21,55,0.1)]"
                  )}
                >
                  {isBestValue && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#f9cc10] text-[#321537] mb-3">
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEn ? "Best Value" : "أفضل قيمة يومية"}
                    </span>
                  )}

                  {/* Vehicle Selector Dropdown */}
                  <div className="relative mb-4">
                    <label
                      htmlFor={`compare-slot-${index}`}
                      className="sr-only"
                    >
                      {isEn ? `Vehicle ${index + 1}` : `السيارة ${index + 1}`}
                    </label>
                    <select
                      id={`compare-slot-${index}`}
                      value={vehicle.slug}
                      onChange={(e) => updateSlot(index, e.target.value)}
                      className="lua-input-field pe-10 font-bold text-sm appearance-none cursor-pointer"
                    >
                      {vehicles.map((opt) => (
                        <option key={opt.slug} value={opt.slug}>
                          {opt.name} — {formatCurrency(opt.pricePerDay, locale)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="aspect-[3/2] rounded-[12px] bg-gradient-to-b from-[#faf8fc] to-[#eee7f3] mb-4 overflow-hidden flex items-center justify-center">
                    <Image
                      src={vehicle.image}
                      alt={vehicle.alt}
                      width={480}
                      height={320}
                      className="w-full h-full object-contain p-2 drop-shadow-[0_10px_14px_rgba(30,10,34,0.22)]"
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[#321537]">
                        <bdi dir="ltr">{vehicle.name}</bdi>
                      </h2>
                      <p className="text-xs text-[#6c5c71] inline-flex items-center gap-1">
                        <span>{getCategoryLabel(vehicle.category, locale)}</span>
                        <span>•</span>
                        <Star className="w-3.5 h-3.5 fill-[#f9cc10] text-[#f9cc10]" aria-hidden="true" />
                        <span className="font-semibold text-[#231327]">
                          {rev.rating.toFixed(1)}
                        </span>
                      </p>
                    </div>
                    <p className="text-lg font-bold text-[#823690]">
                      {formatCurrency(vehicle.pricePerDay, locale)}
                      <span className="text-[11px] font-normal text-[#6c5c71]">
                        /{isEn ? "d" : "يوم"}
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/fleet/${vehicle.slug}`}
                      className="lua-btn lua-btn--ghost lua-btn--sm w-full"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
                      <span>
                        {vehicle.showcase360?.displayMode === "3d" &&
                        vehicle.showcase360?.sketchfabUid
                          ? isEn
                            ? "360° View"
                            : "عرض 360°"
                          : isEn
                          ? "Details"
                          : "التفاصيل"}
                      </span>
                    </Link>
                    <Link
                      href={`/booking?vehicle=${vehicle.slug}`}
                      className="lua-btn lua-btn--primary lua-btn--sm w-full"
                    >
                      <span>{isEn ? "Book Now" : "احجز"}</span>
                      <Arrow className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Comparison Cards (Zero horizontal scroll) */}
          <div className="md:hidden space-y-3">
            {displayedRows.map((row) => (
              <div
                key={row.label}
                className="rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_10px_30px_-24px_rgba(50,21,55,0.22)]"
              >
                <div className="bg-[#321537] text-white px-4 py-2.5 text-xs font-bold">
                  {row.label}
                </div>
                <div className="divide-y divide-[rgba(50,21,55,0.08)]">
                  {selectedVehicles.map((v, idx) => (
                    <div
                      key={`${idx}-${v.slug}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                    >
                      <span className="font-bold text-[#321537]" dir="ltr">
                        {v.name}
                      </span>
                      <span className="font-semibold text-[#231327] text-end">
                        {row.getValue(v) ?? "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {hasAnyFeatures && (
              <div className="rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_10px_30px_-24px_rgba(50,21,55,0.22)]">
                <div className="bg-[#321537] text-white px-4 py-2.5 text-xs font-bold">
                  {isEn ? "Key Features" : "أبرز التجهيزات"}
                </div>
                <div className="divide-y divide-[rgba(50,21,55,0.08)]">
                  {selectedVehicles.map((v, idx) => {
                    const feats = (
                      isEn ? vehiclesEn[v.slug]?.features ?? v.features : v.features
                    ).filter((f) => f.trim() !== "");
                    return (
                      <div key={`${idx}-${v.slug}`} className="px-4 py-3 space-y-1.5">
                        <p className="font-bold text-xs text-[#321537]" dir="ltr">
                          {v.name}
                        </p>
                        {feats.length > 0 ? (
                          <ul className="space-y-1 text-xs text-[#6c5c71]">
                            {feats.map((f) => (
                              <li key={f} className="flex items-start gap-1.5">
                                <Check
                                  className="w-3.5 h-3.5 text-[#823690] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[#6c5c71]">—</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_10px_30px_-24px_rgba(50,21,55,0.22)]">
              <div className="bg-[#321537] text-white px-4 py-2.5 text-xs font-bold">
                {isEn ? "Tabby & Tamara Installments" : "تقسيط تابي وتمارا"}
              </div>
              <div className="divide-y divide-[rgba(50,21,55,0.08)]">
                {selectedVehicles.map((v, idx) => (
                  <div
                    key={`${idx}-${v.slug}`}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <span className="font-bold text-[#321537]" dir="ltr">
                      {v.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEn ? "Supported (0%)" : "متاح (4 دفعات)"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {displayedRows.length === 0 && (
              <div className="rounded-[14px] bg-white border border-[rgba(50,21,55,0.1)] py-8 px-4 text-center text-xs text-[#6c5c71]">
                <Minus className="w-5 h-5 mx-auto mb-1 opacity-50" />
                {isEn
                  ? "All selected vehicles share identical specifications in the filtered rows."
                  : "السيارات المختارة متطابقة في المواصفات المعروضة."}
              </div>
            )}
          </div>

          {/* Desktop Side-by-Side Comparison Matrix */}
          <div className="hidden md:block rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] overflow-hidden shadow-[0_18px_50px_-34px_rgba(50,21,55,0.25)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm border-collapse">
                <thead>
                  <tr className="bg-[#321537] text-white">
                    <th className="text-start py-4 px-5 font-semibold w-[22%]">
                      {isEn ? "Specification" : "المواصفة"}
                    </th>
                    {selectedVehicles.map((v, i) => (
                      <th
                        key={`${i}-${v.slug}`}
                        className="text-start py-4 px-5 font-bold w-[26%]"
                      >
                        <bdi dir="ltr">{v.name}</bdi>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(50,21,55,0.08)]">
                  {displayedRows.map((row) => (
                    <tr
                      key={row.label}
                      className="hover:bg-[#f6f3f7]/55 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-[#321537] bg-[#f7f6f8]/60">
                        {row.label}
                      </td>
                      {selectedVehicles.map((v, idx) => (
                        <td
                          key={`${idx}-${v.slug}`}
                          className="py-3.5 px-5 text-[#231327] font-medium"
                        >
                          {row.getValue(v) ?? "—"}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {/* Key Features Row */}
                  {hasAnyFeatures && (
                    <tr>
                      <td className="py-4 px-5 font-semibold text-[#321537] bg-[#f7f6f8]/60 align-top">
                        {isEn ? "Key Features" : "أبرز التجهيزات"}
                      </td>
                      {selectedVehicles.map((v, idx) => {
                        const feats = (
                          isEn
                            ? vehiclesEn[v.slug]?.features ?? v.features
                            : v.features
                        ).filter((f) => f.trim() !== "");
                        return (
                          <td
                            key={`${idx}-${v.slug}`}
                            className="py-4 px-5 align-top"
                          >
                            {feats.length > 0 ? (
                              <ul className="space-y-1.5 text-xs text-[#6c5c71]">
                                {feats.map((f) => (
                                  <li key={f} className="flex items-start gap-1.5">
                                    <Check
                                      className="w-3.5 h-3.5 text-[#823690] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <span className="text-xs text-[#6c5c71]">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  )}

                  {/* Chauffeur Check Row */}
                  <tr>
                    <td className="py-3.5 px-5 font-semibold text-[#321537] bg-[#f7f6f8]/60">
                      {isEn ? "Tabby & Tamara Installments" : "تقسيط تابي وتمارا"}
                    </td>
                    {selectedVehicles.map((v, idx) => (
                      <td key={`${idx}-${v.slug}`} className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          {isEn ? "Supported (0%)" : "متاح (4 دفعات)"}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {displayedRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-[#6c5c71]"
                      >
                        <Minus className="w-5 h-5 mx-auto mb-1 opacity-50" />
                        {isEn
                          ? "All selected vehicles share identical specifications in the filtered rows."
                          : "السيارات المختارة متطابقة في المواصفات المعروضة."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
