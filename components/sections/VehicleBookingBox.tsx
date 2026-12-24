"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
  Receipt,
  Scale,
  ShieldCheck,
} from "lucide-react";
import type { Vehicle, VehicleColorOption } from "@/types";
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
import { useCompare } from "@/components/CompareProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { DatePickerField } from "@/components/DatePickerField";

interface VehicleBookingBoxProps {
  vehicle: Vehicle;
  selectedColor?: VehicleColorOption | null;
}

const EXTRA_OPTIONS = [
  {
    id: "insurance",
    label: "التغطية التأمينية الشاملة",
    labelEn: "Insurance Coverage",
    sub: "حماية إضافية وتقليل التحمل",
    subEn: "Additional full protection",
    price: 120,
    flat: false,
  },
  {
    id: "gps",
    label: "نظام ملاحة GPS",
    labelEn: "GPS Navigation",
    sub: "نظام ملاحة محدّث لمدن المملكة",
    subEn: "Built-in KSA navigation",
    price: 35,
    flat: false,
  },
  {
    id: "childSeat",
    label: "مقعد أطفال آمن",
    labelEn: "Child Safety Seat",
    sub: "مقعد معتمد للأطفال",
    subEn: "Safe seating for children",
    price: 45,
    flat: false,
  },
  {
    id: "airport",
    label: "استقبال وتوصيل المطار VIP",
    labelEn: "VIP Airport Meet & Greet",
    sub: "استقبال عند بوابة الوصول",
    subEn: "Arrival terminal pickup",
    price: 250,
    flat: true,
  },
] as const;

type OptionId = (typeof EXTRA_OPTIONS)[number]["id"];

export function VehicleBookingBox({
  vehicle,
  selectedColor,
}: VehicleBookingBoxProps) {
  const { locale, isEn } = useLanguage();
  const { isSelected, toggle } = useCompare();
  const { cities, site, bookingPricing } = useSiteData();
  const compared = isSelected(vehicle.slug);
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const today = todayISO();

  const [city, setCity] = useState(cities[0]?.name ?? "الرياض");
  const [pickup, setPickup] = useState(today);
  const [dropoff, setDropoff] = useState(addDaysISO(today, 3));
  const [withChauffeur, setWithChauffeur] = useState(false);
  const [selectedOpts, setSelectedOpts] = useState<string[]>([]);

  const liveAddons = (bookingPricing?.addons ?? []).filter(
    (a) => a.enabled && a.id !== "chauffeur"
  );
  const chauffeurAddon = (bookingPricing?.addons ?? []).find(
    (a) => a.id === "chauffeur"
  );
  const chauffeurDaily = chauffeurAddon?.price ?? 450;

  const days = diffDays(pickup, dropoff);
  const baseTotal = vehicle.pricePerDay * days;
  const chauffeurTotal = withChauffeur ? chauffeurDaily * days : 0;

  const activeOptions = liveAddons.filter((o) => selectedOpts.includes(o.id));
  const optionsTotal = activeOptions.reduce(
    (sum, o) => sum + (o.flat ? o.price : o.price * days),
    0
  );

  const subtotal = baseTotal + chauffeurTotal + optionsTotal;
  const vatRate =
    bookingPricing?.vatEnabled === false ? 0 : bookingPricing?.vatRate ?? 15;
  const vat = Math.round((subtotal * vatRate) / 100);
  const grandTotal = subtotal + vat;
  const installment = Math.round(grandTotal / 4);

  const toggleOption = (id: string) => {
    setSelectedOpts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const bookingUrl = `/booking?vehicle=${encodeURIComponent(
    vehicle.slug
  )}&city=${encodeURIComponent(city)}&pickup=${encodeURIComponent(
    pickup
  )}&dropoff=${encodeURIComponent(dropoff)}${
    withChauffeur ? "&chauffeur=1" : ""
  }${
    selectedColor
      ? `&color=${encodeURIComponent(selectedColor.id)}`
      : ""
  }`;

  const waUrl = buildWhatsAppUrl(
    isEn
      ? [
          "Hello LUA Car Rental Team,",
          `I would like to book ${vehicle.name}`,
          selectedColor
            ? `• Preferred Color: ${selectedColor.nameEn || selectedColor.name}`
            : "",
          `• City: ${city}`,
          `• Dates: ${pickup} to ${dropoff} (${days} days)`,
          withChauffeur ? "• Service: With Chauffeur" : "• Service: Self-Drive",
          ...activeOptions.map((o) => `• Add-on: ${o.labelEn || o.label}`),
          `• Estimated Total (incl. VAT): ${formatCurrency(grandTotal, "en")}`,
        ]
      : [
          "مرحبًا فريق لوا لتأجير السيارات،",
          `أرغب في حجز سيارة ${vehicle.name}`,
          selectedColor ? `• اللون المفضّل: ${selectedColor.name}` : "",
          `• المدينة: ${city}`,
          `• من: ${pickup} إلى: ${dropoff} (${days} أيام)`,
          withChauffeur ? "• الخدمة: مع سائق محترف" : "• الخدمة: قيادة ذاتية",
          ...activeOptions.map((o) => `• إضافة: ${o.label}`),
          `• الإجمالي التقديري شامل الضريبة: ${formatCurrency(grandTotal, "ar")}`,
        ],
    site.contact.whatsapp
  );

  return (
    <aside className="rounded-[18px] bg-white border border-[rgba(50,21,55,0.12)] shadow-[0_22px_60px_-28px_rgba(50,21,55,0.3)] p-6 lg:sticky lg:top-[104px]">
      <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[rgba(50,21,55,0.1)]">
        <div>
          <h2 className="text-lg font-bold text-[#321537]">
            {isEn ? "Book This Car" : "احجز هذه السيارة"}
          </h2>
          <p className="text-xs text-[#6c5c71]">
            {isEn ? "Instant itemized cost receipt" : "حاسبة وريسيت التكلفة الفوري"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggle(vehicle.slug)}
          aria-pressed={compared}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer",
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
                ? "In Compare"
                : "في المقارنة"
              : isEn
              ? "Compare"
              : "قارن"}
          </span>
        </button>
      </div>

      {/* Selected Color Pill */}
      {selectedColor && (
        <div className="mb-4 px-3 py-2 rounded-xl bg-[#faf8fc] border border-[#321537]/10 flex items-center gap-2 text-xs font-semibold text-[#321537]">
          <span
            className="w-4 h-4 rounded-full border border-black/20 shrink-0"
            style={{ backgroundColor: selectedColor.hex || "#111827" }}
          />
          <span className="text-[#6c5c71]">
            {isEn ? "Selected Color:" : "اللون المختار:"}
          </span>
          <span className="font-bold">
            {isEn ? selectedColor.nameEn || selectedColor.name : selectedColor.name}
          </span>
        </div>
      )}

      {/* Mode Switch */}
      {vehicle.chauffeurAvailable && (
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[10px] bg-[#f6f3f7] mb-4">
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

      {/* Location & Dates */}
      <div className="grid gap-3.5 mb-5">
        <div>
          <label
            htmlFor="detail-city"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
          >
            <MapPin className="w-4 h-4 text-[#823690]" aria-hidden="true" />
            {isEn ? "Pick-up Location" : "مدينة الاستلام"}
          </label>
          <div className="relative">
            <select
              id="detail-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              {cities.map((c) => (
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
              {isEn ? "Pick-up Date" : "الاستلام"}
            </label>
            <DatePickerField
              id="detail-pickup"
              variant="input"
              value={pickup}
              minDate={today}
              rangeStart={pickup}
              rangeEnd={dropoff}
              onChange={(next) => {
                setPickup(next);
                if (next && dropoff < next) {
                  setDropoff(addDaysISO(next, 1));
                }
              }}
            />
          </div>
          <div>
            <label
              htmlFor="detail-dropoff"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#321537] mb-1.5"
            >
              <Calendar className="w-4 h-4 text-[#823690]" aria-hidden="true" />
              {isEn ? "Return Date" : "التسليم"}
            </label>
            <DatePickerField
              id="detail-dropoff"
              variant="input"
              align="end"
              value={dropoff}
              minDate={pickup || today}
              rangeStart={pickup}
              rangeEnd={dropoff}
              onChange={(next) => setDropoff(next)}
            />
          </div>
        </div>
      </div>

      {/* Additional Options Checkboxes (controlled from Admin Dashboard) */}
      {liveAddons.length > 0 && (
        <div className="mb-5">
          <p className="text-sm font-semibold text-[#321537] mb-2.5">
            {isEn ? "Additional Options" : "خيارات إضافية"}
          </p>
          <div className="space-y-2">
            {liveAddons.map((opt) => {
              const checked = selectedOpts.includes(opt.id);
              return (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between gap-2.5 p-2.5 rounded-[10px] border cursor-pointer transition-colors",
                    checked
                      ? "border-[#823690] bg-[#f6eef8]/60"
                      : "border-[rgba(50,21,55,0.08)] hover:border-[#823690]/35"
                  )}
                >
                  <span className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOption(opt.id)}
                      className="mt-1 w-4 h-4 accent-[#823690] shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-[#231327]">
                        {isEn ? opt.labelEn || opt.label : opt.label}
                      </span>
                      <span className="block text-[11px] text-[#6c5c71]">
                        {isEn ? opt.descEn || opt.desc : opt.desc}
                      </span>
                    </span>
                  </span>
                  <span className="text-xs font-bold text-[#823690] shrink-0">
                    {formatCurrency(opt.price, locale)}
                    {opt.flat ? "" : isEn ? "/d" : "/يوم"}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Live Cost Receipt Card */}
      <div className="rounded-[14px] bg-[#f8f5fa] border border-dashed border-[#823690]/35 p-4 mb-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between pb-2 border-b border-dashed border-[#823690]/25">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#321537]">
            <Receipt className="w-4 h-4 text-[#823690]" aria-hidden="true" />
            <span>{isEn ? "Cost Receipt" : "ملخص وتفاصيل التكلفة"}</span>
          </span>
          <span className="text-xs font-semibold text-[#6c5c71]">
            {days}{" "}
            {isEn
              ? days === 1
                ? "day"
                : "days"
              : days === 1
              ? "يوم"
              : days === 2
              ? "يومان"
              : "أيام"}
          </span>
        </div>

        <div className="flex justify-between text-xs text-[#6c5c71]">
          <span>
            {isEn
              ? `Vehicle (${days} × ${formatCurrency(vehicle.pricePerDay, "en")})`
              : `الإيجار (${days} × ${formatCurrency(vehicle.pricePerDay, "ar")})`}
          </span>
          <span className="font-semibold text-[#231327]">
            {formatCurrency(baseTotal, locale)}
          </span>
        </div>

        {withChauffeur && (
          <div className="flex justify-between text-xs text-[#6c5c71]">
            <span>
              {isEn
                ? `Chauffeur (${days} × ${formatCurrency(chauffeurDaily, "en")})`
                : `سائق محترف (${days} × ${formatCurrency(chauffeurDaily, "ar")})`}
            </span>
            <span className="font-semibold text-[#231327]">
              {formatCurrency(chauffeurTotal, locale)}
            </span>
          </div>
        )}

        {activeOptions.map((opt) => {
          const cost = opt.flat ? opt.price : opt.price * days;
          return (
            <div key={opt.id} className="flex justify-between text-xs text-[#6c5c71]">
              <span>{isEn ? opt.labelEn || opt.label : opt.label}</span>
              <span className="font-semibold text-[#231327]">
                {formatCurrency(cost, locale)}
              </span>
            </div>
          );
        })}

        <div className="flex justify-between text-xs text-[#6c5c71] pt-2 border-t border-[rgba(50,21,55,0.08)]">
          <span>{isEn ? "Subtotal" : "المجموع الفرعي"}</span>
          <span className="font-semibold text-[#231327]">
            {formatCurrency(subtotal, locale)}
          </span>
        </div>

        <div className="flex justify-between text-xs text-[#6c5c71]">
          <span>
            {isEn
              ? `${bookingPricing?.vatLabelEn || "VAT"} (${vatRate}%)`
              : `${bookingPricing?.vatLabelAr || "ضريبة القيمة المضافة"} (${vatRate}%)`}
          </span>
          <span className="font-semibold text-[#231327]">
            {formatCurrency(vat, locale)}
          </span>
        </div>

        <div className="flex justify-between items-baseline pt-2.5 border-t border-dashed border-[#823690]/30 font-bold text-[#321537]">
          <span>{isEn ? "Total Price" : "الإجمالي شامل الضريبة"}</span>
          <span className="text-xl text-[#823690]">
            {formatCurrency(grandTotal, locale)}
          </span>
        </div>

        <div className="rounded-lg bg-white/80 px-3 py-2 text-[11.5px] text-[#321537] flex items-center justify-between gap-2">
          <span>
            {isEn
              ? "Or 4 interest-free payments"
              : "أو 4 دفعات بدون فوائد (تابي / تمارا)"}
          </span>
          <strong className="text-[#823690] shrink-0">
            {formatCurrency(installment, locale)}
          </strong>
        </div>

        <div className="flex justify-between text-[11px] text-[#6c5c71]">
          <span>{isEn ? "Refundable Deposit" : "مبلغ الضمان المسترد"}</span>
          <span>{formatCurrency(vehicle.deposit, locale)}</span>
        </div>
      </div>

      <PaymentBadges compact className="mb-4" />

      <div className="grid gap-2.5">
        <Link href={bookingUrl} className="lua-btn lua-btn--primary w-full">
          <span>{isEn ? "Book Now" : "احجز الآن"}</span>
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
          <span>{isEn ? "Inquire via WhatsApp" : "استفسر عبر واتساب"}</span>
        </a>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-[#6c5c71] leading-relaxed">
        <ShieldCheck
          className="w-4 h-4 text-[#823690] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>
          {isEn
            ? `Free cancellation up to 24h before pickup. Weekly: ${formatCurrency(
                vehicle.pricePerWeek,
                "en"
              )} • Monthly: ${formatCurrency(vehicle.pricePerMonth, "en")}`
            : `إلغاء مجاني قبل 24 ساعة من موعد الاستلام. أسبوعيًا: ${formatCurrency(
                vehicle.pricePerWeek,
                "ar"
              )} • شهريًا: ${formatCurrency(vehicle.pricePerMonth, "ar")}`}
        </span>
      </p>
    </aside>
  );
}
