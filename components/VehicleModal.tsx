"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Info, X } from "lucide-react";
import type { Vehicle } from "@/types";
import {
  buildWhatsAppUrl,
  formatCurrency,
  getCategoryLabel,
} from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { WhatsAppIcon } from "@/components/BrandIcons";

interface VehicleModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onInquire: (vehicle: Vehicle) => void;
}

export function VehicleModal({ vehicle, onClose }: VehicleModalProps) {
  const { locale, isEn } = useLanguage();
  const { site, vehiclesEn } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  useEffect(() => {
    if (!vehicle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [vehicle, onClose]);

  const en = vehicle ? vehiclesEn[vehicle.slug] : undefined;
  const waUrl = vehicle
    ? buildWhatsAppUrl(
        isEn
          ? [
              "Hello LUA Car Rental Team,",
              `I would like to inquire about renting ${vehicle.name}.`,
            ]
          : [
              "مرحبًا فريق لوا لتأجير السيارات،",
              `أرغب في الاستفسار عن سيارة ${vehicle.name}.`,
            ],
        site.contact.whatsapp
      )
    : "#";

  return (
    <AnimatePresence>
      {vehicle && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#140818]/65 backdrop-blur-[5px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lua-vehicle-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="relative w-full max-w-[920px] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[18px] bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close" : "إغلاق"}
              className="absolute top-3.5 end-3.5 z-10 grid place-items-center w-11 h-11 rounded-full bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
              <div className="flex items-center justify-center bg-[#f7f6f8] p-6">
                <Image
                  src={vehicle.image}
                  alt={vehicle.alt}
                  width={768}
                  height={512}
                  className="w-full h-auto mix-blend-multiply"
                />
              </div>

              <div className="p-8 max-sm:p-5">
                <p className="lua-eyebrow">
                  {getCategoryLabel(vehicle.category, locale)}
                </p>
                <h2
                  id="lua-vehicle-modal-title"
                  className="text-[28px] font-bold leading-[1.3] text-[#321537] mb-5"
                >
                  <bdi dir="ltr">{vehicle.name}</bdi>
                </h2>

                <dl className="grid border-t border-[rgba(50,21,55,0.1)] mb-4">
                  <div className="flex justify-between gap-4 py-3 border-b border-[rgba(50,21,55,0.1)]">
                    <dt className="text-sm text-[#6c5c71]">
                      {isEn ? "Category" : "الفئة"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {getCategoryLabel(vehicle.category, locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3 border-b border-[rgba(50,21,55,0.1)]">
                    <dt className="text-sm text-[#6c5c71]">
                      {isEn ? "Body Type" : "نوع الهيكل"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      {isEn && en ? en.body : vehicle.body}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3 border-b border-[rgba(50,21,55,0.1)]">
                    <dt className="text-sm text-[#6c5c71]">
                      {isEn ? "Manufacturer" : "الشركة المصنعة"}
                    </dt>
                    <dd className="font-semibold text-[#231327]">
                      <bdi dir="ltr">{vehicle.make}</bdi>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3 border-b border-[rgba(50,21,55,0.1)]">
                    <dt className="text-sm text-[#6c5c71]">
                      {isEn ? "Daily Rate" : "السعر اليومي التقديري"}
                    </dt>
                    <dd className="font-bold text-[#823690]">
                      {formatCurrency(vehicle.pricePerDay, locale)} /{" "}
                      {isEn ? "day" : "يوم"}
                    </dd>
                  </div>
                </dl>

                <p className="flex gap-2 mb-6 text-[13.5px] leading-[1.7] text-[#6c5c71]">
                  <Info
                    className="w-[18px] h-[18px] mt-0.5 text-[#823690] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {isEn
                      ? "Installments available via Tabby & Tamara. Online payment via Tap & Moyasar."
                      : "متاح التقسيط عبر تابي وتمارا، والدفع الإلكتروني عبر تاب وميسر."}
                  </span>
                </p>

                <div className="grid gap-2.5">
                  <Link
                    href={`/fleet/${vehicle.slug}`}
                    onClick={onClose}
                    className="lua-btn lua-btn--primary w-full"
                  >
                    <span>
                      {isEn ? "View Full Specifications" : "عرض المواصفات الكاملة"}
                    </span>
                    <Arrow
                      className="w-[18px] h-[18px] lua-btn__arrow"
                      aria-hidden="true"
                    />
                  </Link>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href={`/booking?vehicle=${vehicle.slug}`}
                      onClick={onClose}
                      className="lua-btn lua-btn--purple lua-btn--sm w-full"
                    >
                      <span>{isEn ? "Book Now" : "احجز السيارة"}</span>
                    </Link>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lua-btn lua-btn--whatsapp lua-btn--sm w-full"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>{isEn ? "Inquire Now" : "استفسر الآن"}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
