"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Car,
  Check,
  Cog,
  RotateCw,
  Scale,
  Star,
  Users,
  Video,
} from "lucide-react";
import type { Vehicle } from "@/types";
import {
  AVAILABILITY_META,
  cn,
  formatCurrency,
  getCategoryLabel,
} from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const { locale, isEn } = useLanguage();
  const { isSelected, toggle } = useCompare();
  const { vehiclesEn, getVehicleReviews } = useSiteData();
  const compared = isSelected(vehicle.slug);
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const avail = AVAILABILITY_META[vehicle.availability];
  const en = vehiclesEn[vehicle.slug];
  const ratingBundle = getVehicleReviews(vehicle.slug);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const colorOptions = vehicle.colors ?? [];
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);
  const activeColor = selectedColorId
    ? colorOptions.find((c) => c.id === selectedColorId) ?? null
    : null;
  const displayImage = activeColor?.image || vehicle.image;
  const detailHref = activeColor
    ? `/fleet/${vehicle.slug}?color=${encodeURIComponent(activeColor.id)}`
    : `/fleet/${vehicle.slug}`;
  const bookingHref = activeColor
    ? `/booking?vehicle=${encodeURIComponent(vehicle.slug)}&color=${encodeURIComponent(activeColor.id)}`
    : `/booking?vehicle=${encodeURIComponent(vehicle.slug)}`;

  return (
    <motion.article
      className="lua-car group"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpot({ x, y, active: true });
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(130, 54, 144, 0.09), transparent 65%)`,
        }}
      />

      <div className="lua-car__media">
        <span
          className={cn(
            "absolute top-3.5 start-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-xs",
            avail.badgeClass
          )}
        >
          <span
            className={cn("w-1.5 h-1.5 rounded-full", avail.dotClass)}
            aria-hidden="true"
          />
          {isEn ? avail.labelEn : avail.label}
        </span>

        {/* Showcase Badge & Compare quick actions on top end */}
        <div className="absolute top-3.5 end-3.5 z-10 flex items-center gap-1.5">
          {vehicle.showcase360?.displayMode === "3d" &&
            vehicle.showcase360?.sketchfabUid && (
              <Link
                href={`/fleet/${vehicle.slug}`}
                title={isEn ? "360° View" : "عرض 360°"}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#321537]/90 text-[#f9cc10] backdrop-blur-xs hover:bg-[#321537] transition-colors"
              >
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span>360°</span>
              </Link>
            )}
          {vehicle.showcase360?.displayMode === "video" &&
            vehicle.showcase360?.videoUrl && (
              <Link
                href={`/fleet/${vehicle.slug}`}
                title={isEn ? "Vehicle Video" : "فيديو السيارة"}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#321537]/90 text-[#f9cc10] backdrop-blur-xs hover:bg-[#321537] transition-colors"
              >
                <Video className="w-3 h-3" aria-hidden="true" />
                <span>{isEn ? "Video" : "فيديو"}</span>
              </Link>
            )}

          <button
            type="button"
            onClick={() => toggle(vehicle.slug)}
            aria-pressed={compared}
            title={isEn ? "Compare vehicle" : "مقارنة السيارة"}
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-xs transition-colors cursor-pointer",
              compared
                ? "bg-[#823690] text-white border-[#823690]"
                : "bg-white/90 text-[#321537] border-[rgba(50,21,55,0.12)] hover:border-[#823690]"
            )}
          >
            {compared ? (
              <Check className="w-3 h-3" aria-hidden="true" />
            ) : (
              <Scale className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{isEn ? "Compare" : "قارن"}</span>
          </button>
        </div>

        <Link href={detailHref} className="block w-full h-full">
          <Image
            src={displayImage}
            alt={activeColor ? `${vehicle.name} — ${activeColor.name}` : vehicle.alt}
            width={768}
            height={512}
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          />
        </Link>
      </div>

      <div className="lua-car__body pt-2 relative z-10">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div>
            <h3 className="lua-car__name">
              <Link
                href={`/fleet/${vehicle.slug}`}
                className="hover:text-[#823690] transition-colors"
              >
                <bdi dir="ltr">{vehicle.name}</bdi>
              </Link>
            </h3>
            <div className="flex items-center gap-2 text-xs text-[#6c5c71] mt-0.5">
              <span>
                {getCategoryLabel(vehicle.category, locale)} • {vehicle.specs.year}
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#321537]">
                <Star className="w-3.5 h-3.5 fill-[#f9cc10] text-[#f9cc10]" aria-hidden="true" />
                {ratingBundle.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="text-end shrink-0">
            <p className="text-lg font-bold text-[#321537] leading-tight">
              {formatCurrency(vehicle.pricePerDay, locale)}
            </p>
            <p className="text-xs text-[#6c5c71]">
              {isEn ? "per day" : "يوميًا"}
            </p>
          </div>
        </div>

        {colorOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-[rgba(50,21,55,0.06)]">
            {colorOptions.map((c) => {
              const isSelectedColor = activeColor?.id === c.id;
              const label = isEn ? c.nameEn || c.name : c.name;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedColorId(c.id);
                  }}
                  title={label}
                  aria-label={label}
                  aria-pressed={isSelectedColor}
                  className={cn(
                    "w-5 h-5 rounded-full border transition-all cursor-pointer shrink-0",
                    isSelectedColor
                      ? "border-[#321537] ring-2 ring-[#823690]/50 scale-110"
                      : "border-black/20 hover:scale-110"
                  )}
                  style={{ backgroundColor: c.hex || "#111827" }}
                />
              );
            })}
            {activeColor && (
              <span className="text-[11px] font-semibold text-[#321537] ms-1 truncate">
                {isEn ? activeColor.nameEn || activeColor.name : activeColor.name}
              </span>
            )}
          </div>
        )}

        <ul className="grid grid-cols-2 gap-x-3 gap-y-2 mt-3.5 pt-3.5 border-t border-[rgba(50,21,55,0.08)] text-[13px] text-[#6c5c71]">
          <li className="inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#321537] shrink-0" aria-hidden="true" />
            <span>
              {vehicle.specs.seats} {isEn ? "Seats" : "مقاعد"}
            </span>
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Briefcase
              className="w-4 h-4 text-[#321537] shrink-0"
              aria-hidden="true"
            />
            <span>
              {vehicle.specs.luggage} {isEn ? "Bags" : "حقائب"}
            </span>
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Car className="w-4 h-4 text-[#321537] shrink-0" aria-hidden="true" />
            <span>{isEn && en ? en.body : vehicle.body}</span>
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Cog className="w-4 h-4 text-[#321537] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isEn && en ? en.transmission : vehicle.specs.transmission}
            </span>
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-2 border-t border-[rgba(50,21,55,0.1)] relative z-10">
        <Link
          href={detailHref}
          className="flex items-center justify-center gap-1.5 min-h-[52px] text-sm font-semibold text-[#823690] hover:bg-[#823690]/5 transition-colors border-e border-[rgba(50,21,55,0.1)]"
        >
          <span>{isEn ? "Details" : "التفاصيل"}</span>
          <Arrow
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
        <Link
          href={bookingHref}
          className="flex items-center justify-center min-h-[52px] text-sm font-semibold bg-[#f9cc10] text-[#321537] hover:bg-[#ffd83d] transition-colors"
        >
          {isEn ? "Book Now" : "احجز الآن"}
        </Link>
      </div>
    </motion.article>
  );
}
