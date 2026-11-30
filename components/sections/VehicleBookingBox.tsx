"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { Vehicle } from "@/types";
import { CITIES } from "@/data/site";
import {
  addDaysISO,
  buildWhatsAppUrl,
  cn,
  diffDays,
  formatCurrency,
  todayISO,
} from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { PaymentBadges } from "@/components/PaymentBadges";
import { useLanguage } from "@/components/LanguageProvider";

interface VehicleBookingBoxProps {
  vehicle: Vehicle;
}

export function VehicleBookingBox({ vehicle }: VehicleBookingBoxProps) {
  const { locale, isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const today = todayISO();
  const [city, setCity] = useState(CITIES[0].name);
  const [pickup, setPickup] = useState(today);
  const [dropoff, setDropoff] = useState(addDaysISO(today, 3));
  const [withChauffeur, setWithChauffeur] = useState(false);

  const days = diffDays(pickup, dropoff);
  const chauffeurDaily = 450;
  const baseTotal = vehicle.pricePerDay * days;
  const chauffeurTotal = withChauffeur ? chauffeurDaily * days : 0;
  const estimatedSubtotal = baseTotal + chauffeurTotal;

  const bookingUrl = `/booking?vehicle=${encodeURIComponent(
    vehicle.slug
  )}&city=${encodeURIComponent(city)}&pickup=${encodeURIComponent(
    pickup
  )}&dropoff=${encodeURIComponent(dropoff)}${
    withChauffeur ? "&chauffeur=1" : ""
  }`;

  const waUrl = buildWhatsAppUrl(
    isEn
      ? [
          "Hello LUA Car Rental Team,",
          `I would like to book ${vehicle.name}`,
          `• City: ${city}`,
          `• Dates: ${pickup} to ${dropoff} (${days} days)`,
          withChauffeur ? "• Service: With Chauffeur" : "• Service: Self-Drive",
        ]
      : [
          "مرحبًا فريق لوا لتأجير السيارات،",
          `أرغب في حجز سيارة ${vehicle.name}`,
          `• المدينة: ${city}`,
          `• من: ${pickup} إلى: ${dropoff} (${days} أيام)`,
          withChauffeur ? "• الخدمة: مع سائق محترف" : "• الخدمة: قيادة ذاتية",
        ]
  );

  return (
    <aside className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_18px_50px_-28px_rgba(50,21,55,0.3)] p-6 lg:sticky lg:top-[104px]">
      <div className="flex items-baseline justify-between gap-3 pb-4 mb-5 border-b border-[rgba(50,21,55,0.1)]">
        <div>
          <p className="text-xs text-[#6c5c71]">
            {isEn ? "Daily Rate" : "السعر اليومي"}
          </p>
          <p className="text-[28px] font-bold text-[#321537] leading-tight">
            {formatCurrency(vehicle.pricePerDay, locale)}
          </p>
        </div>
        <div className="text-end text-xs text-[#6c5c71] space-y-0.5">
          <p>
            {isEn ? "Weekly:" : "أسبوعيًا:"}{" "}
            {formatCurrency(vehicle.pricePerWeek, locale)}
          </p>
          <p>
            {isEn ? "Monthly:" : "شهريًا:"}{" "}
            {formatCurrency(vehicle.pricePerMonth, locale)}
          </p>
        </div>
      </div>

      {vehicle.chauffeurAvailable && (
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-[#f6f3f7] mb-5">
          <button
            type="button"
            onClick={() => setWithChauffeur(false)}
            className={cn(
              "min-h-[40px] rounded-[8px] text-sm font-semibold transition-colors cursor-pointer",
              !withChauffeur
                ? "bg-[#321537] text-white"
                : "text-[#6c5c71] hover:text-[#321537]"
            )}
          >
            {isEn ? "Self-Drive" : "قيادة ذاتية"}
          </button>
          <button
            type="button"
            onClick={() => setWithChauffeur(true)}
            className={cn(
              "min-h-[40px] rounded-[8px] text-sm font-semibold transition-colors cursor-pointer",
              withChauffeur
                ? "bg-[#321537] text-white"
                : "text-[#6c5c71] hover:text-[#321537]"
            )}
          >
            {isEn ? "Chauffeur (+450/d)" : "مع سائق (+450/يوم)"}
          </button>
        </div>
      )}

      <div className="grid gap-3.5 mb-5">
        <div>
          <label
            htmlFor="detail-city"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
          >
            <MapPin className="w-4 h-4 text-[#823690]" aria-hidden="true" />
            {isEn ? "Pickup City" : "مدينة الاستلام"}
          </label>
          <div className="relative">
            <select
              id="detail-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {isEn ? c.nameEn : c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="detail-pickup"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
            >
              <Calendar className="w-4 h-4 text-[#823690]" aria-hidden="true" />
              {isEn ? "Pickup" : "الاستلام"}
            </label>
            <input
              id="detail-pickup"
              type="date"
              min={today}
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                if (dropoff < e.target.value) {
                  setDropoff(addDaysISO(e.target.value, 1));
                }
              }}
              className="lua-input-field text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="detail-dropoff"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
            >
              <Calendar className="w-4 h-4 text-[#823690]" aria-hidden="true" />
              {isEn ? "Return" : "التسليم"}
            </label>
            <input
              id="detail-dropoff"
              type="date"
              min={pickup || today}
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
              className="lua-input-field text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-[12px] bg-[#f6f3f7] p-4 mb-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#6c5c71]">
          <span>
            {isEn
              ? `Rental (${days} ${days === 1 ? "day" : "days"})`
              : `الإيجار (${days} ${
                  days === 1 ? "يوم" : days === 2 ? "يومان" : "أيام"
                })`}
          </span>
          <span className="font-semibold text-[#231327]">
            {formatCurrency(baseTotal, locale)}
          </span>
        </div>
        {withChauffeur && (
          <div className="flex justify-between text-[#6c5c71]">
            <span>{isEn ? "Professional Chauffeur" : "خدمة السائق المحترف"}</span>
            <span className="font-semibold text-[#231327]">
              {formatCurrency(chauffeurTotal, locale)}
            </span>
          </div>
        )}
        <div className="flex justify-between pt-2 border-t border-[rgba(50,21,55,0.1)] font-bold text-[#321537]">
          <span>
            {isEn ? "Estimated Subtotal (excl. VAT)" : "الإجمالي التقديري (قبل الضريبة)"}
          </span>
          <span className="text-[#823690]">
            {formatCurrency(estimatedSubtotal, locale)}
          </span>
        </div>
      </div>

      <PaymentBadges compact className="mb-4" />

      <div className="grid gap-2.5">
        <Link href={bookingUrl} className="lua-btn lua-btn--primary w-full">
          <span>{isEn ? "Continue to Booking" : "متابعة الحجز الآن"}</span>
          <Arrow
            className="w-[18px] h-[18px] lua-btn__arrow"
            aria-hidden="true"
          />
        </Link>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lua-btn lua-btn--whatsapp w-full"
        >
          <WhatsAppIcon className="w-[18px] h-[18px]" />
          <span>{isEn ? "Inquire via WhatsApp" : "استفسار فوري عبر واتساب"}</span>
        </a>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-[#6c5c71] leading-relaxed">
        <ShieldCheck
          className="w-4 h-4 text-[#823690] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>
          {isEn
            ? `Free cancellation up to 24h before pickup. Refundable deposit: ${formatCurrency(
                vehicle.deposit,
                "en"
              )}.`
            : `إلغاء مجاني قبل 24 ساعة من موعد الاستلام. مبلغ الضمان المسترد ${formatCurrency(
                vehicle.deposit,
                "ar"
              )}.`}
        </span>
      </p>
    </aside>
  );
}
