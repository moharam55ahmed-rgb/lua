"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Briefcase, Car, Cog, Users } from "lucide-react";
import type { Vehicle } from "@/types";
import { VEHICLE_EN } from "@/data/translations";
import {
  AVAILABILITY_META,
  cn,
  formatCurrency,
  getCategoryLabel,
} from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const { locale, isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const avail = AVAILABILITY_META[vehicle.availability];
  const en = VEHICLE_EN[vehicle.slug];
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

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
      {/* Subtle interactive spotlight sheen */}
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

        <Link href={`/fleet/${vehicle.slug}`} className="block w-full h-full">
          <Image
            src={vehicle.image}
            alt={vehicle.alt}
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
            <p className="text-sm text-[#6c5c71]">
              {getCategoryLabel(vehicle.category, locale)} • {vehicle.specs.year}
            </p>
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

        <ul className="grid grid-cols-2 gap-x-3 gap-y-2 mt-4 pt-3.5 border-t border-[rgba(50,21,55,0.08)] text-[13px] text-[#6c5c71]">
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
          href={`/fleet/${vehicle.slug}`}
          className="flex items-center justify-center gap-1.5 min-h-[52px] text-sm font-semibold text-[#823690] hover:bg-[#823690]/5 transition-colors border-e border-[rgba(50,21,55,0.1)]"
        >
          <span>{isEn ? "Details" : "التفاصيل"}</span>
          <Arrow className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        </Link>
        <Link
          href={`/booking?vehicle=${vehicle.slug}`}
          className="flex items-center justify-center min-h-[52px] text-sm font-semibold bg-[#f9cc10] text-[#321537] hover:bg-[#ffd83d] transition-colors"
        >
          {isEn ? "Book Now" : "احجز الآن"}
        </Link>
      </div>
    </motion.article>
  );
}
