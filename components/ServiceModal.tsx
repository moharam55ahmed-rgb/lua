"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Service } from "@/types";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";
import { WhatsAppIcon } from "@/components/BrandIcons";

interface ServiceModalProps {
  service: Service | null;
  onClose: () => void;
  onInquire: (service: Service) => void;
}

export function ServiceModal({ service, onClose }: ServiceModalProps) {
  const { isEn } = useLanguage();
  const { site, servicesEn } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [service, onClose]);

  const en = service ? servicesEn[service.id] : undefined;
  const title = service ? (isEn && en ? en.title : service.title) : "";
  const details = service ? (isEn && en ? en.details : service.details) : [];

  const waUrl = service
    ? buildWhatsAppUrl(
        isEn
          ? [
              "Hello LUA Car Rental Team,",
              `I would like to inquire about: ${title}`,
            ]
          : ["مرحبًا فريق لوا لتأجير السيارات،", `أرغب في طلب/الاستفسار عن: ${title}`],
        site.contact.whatsapp
      )
    : "#";

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#140818]/65 backdrop-blur-[5px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lua-service-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="relative w-full max-w-[640px] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[18px] bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close" : "إغلاق"}
              className="absolute top-3.5 end-3.5 z-10 grid place-items-center w-11 h-11 rounded-full bg-white/92 text-[#321537] hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-video overflow-hidden bg-[#321537]">
              <Image
                src={service.image}
                alt={service.alt}
                width={768}
                height={432}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-7 max-sm:p-5">
              <p className="lua-eyebrow">{isEn ? "Our Services" : "خدماتنا"}</p>
              <h2
                id="lua-service-modal-title"
                className="text-[26px] font-bold text-[#321537] mb-3"
              >
                {title}
              </h2>

              <div className="grid gap-2.5 mb-6 text-[#6c5c71] leading-[1.85]">
                {details.map((paragraph, index) => (
                  <p
                    key={index}
                    className={index === 0 ? "text-[#231327] font-medium" : ""}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lua-btn lua-btn--whatsapp"
                >
                  <WhatsAppIcon className="w-[18px] h-[18px]" />
                  <span>{isEn ? "Inquire via WhatsApp" : "استفسر عبر واتساب"}</span>
                </a>
                <Link
                  href={`/services#${service.id}`}
                  onClick={onClose}
                  className="lua-btn lua-btn--primary"
                >
                  <span>{isEn ? "Service Details" : "تفاصيل الخدمة"}</span>
                  <Arrow
                    className="w-[18px] h-[18px] lua-btn__arrow"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
