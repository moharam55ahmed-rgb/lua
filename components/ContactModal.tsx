"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Phone, Mail, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { buildWhatsAppUrl } from "@/lib/utils";
import { useSiteData } from "@/components/SiteDataProvider";

export type ContactRequestType =
  | "general"
  | "vehicle"
  | "search"
  | "service"
  | "corporate";

export interface ContactContext {
  type: ContactRequestType;
  vehicleName?: string;
  serviceTitle?: string;
  city?: string;
  pickup?: string;
  dropoff?: string;
}

const REQUEST_LABELS: Record<ContactRequestType, string> = {
  general: "استفسار عام",
  vehicle: "استفسار عن سيارة",
  search: "استفسار عن التوفر",
  service: "طلب خدمة",
  corporate: "حلول الشركات والجهات الحكومية",
};

interface ContactModalProps {
  open: boolean;
  context: ContactContext;
  onClose: () => void;
}

export function ContactModal({ open, context, onClose }: ContactModalProps) {
  const { site } = useSiteData();
  const [type, setType] = useState<ContactRequestType>(context.type);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setType(context.type);
  }, [context.type, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const summaryRows: Array<{ label: string; value: string }> = [];
  if (context.vehicleName)
    summaryRows.push({ label: "السيارة", value: context.vehicleName });
  if (context.serviceTitle)
    summaryRows.push({ label: "الخدمة", value: context.serviceTitle });
  if (context.city) summaryRows.push({ label: "مدينة الاستلام", value: context.city });
  if (context.pickup)
    summaryRows.push({ label: "تاريخ الاستلام", value: context.pickup });
  if (context.dropoff)
    summaryRows.push({ label: "تاريخ التسليم", value: context.dropoff });

  const waUrl = buildWhatsAppUrl(
    [
      "مرحبًا فريق لوا لتأجير السيارات،",
      "أرغب في الاستفسار عن التالي:",
      `• نوع الطلب: ${REQUEST_LABELS[type]}`,
      ...summaryRows.map((r) => `• ${r.label}: ${r.value}`),
      name.trim() ? `• الاسم: ${name.trim()}` : "",
      notes.trim() ? `• تفاصيل إضافية: ${notes.trim()}` : "",
    ],
    site.contact.whatsapp
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#140818]/65 backdrop-blur-[5px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lua-contact-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="relative w-full max-w-[540px] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[18px] bg-white p-7 max-sm:p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-3.5 end-3.5 grid place-items-center w-11 h-11 rounded-full bg-[#f6f3f7] text-[#321537] hover:bg-[#ebe4ee] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="lua-eyebrow">تواصل معنا</p>
        <h2
          id="lua-contact-modal-title"
          className="text-[26px] font-bold text-[#321537]"
        >
          أرسل استفسارك
        </h2>
        <p className="mt-1.5 mb-5 text-[14.5px] text-[#6c5c71]">
          اختر نوع الطلب وأضف ما تريد، ثم أرسل الرسالة بنفسك عبر واتساب.
        </p>

        <form className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label
              htmlFor="modal-contact-type"
              className="block mb-1.5 text-sm font-semibold text-[#321537]"
            >
              نوع الطلب
            </label>
            <div className="relative">
              <select
                id="modal-contact-type"
                value={type}
                onChange={(e) => setType(e.target.value as ContactRequestType)}
                className="lua-input-field pe-10 appearance-none cursor-pointer"
              >
                {(Object.keys(REQUEST_LABELS) as ContactRequestType[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {REQUEST_LABELS[key]}
                    </option>
                  )
                )}
              </select>
              <ChevronDown
                className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          {summaryRows.length > 0 && (
            <dl className="grid gap-1.5 p-3.5 rounded-[10px] bg-[#f6f3f7] text-sm">
              {summaryRows.map((row) => (
                <div key={row.label} className="flex gap-2">
                  <dt className="text-[#6c5c71] shrink-0">{row.label}:</dt>
                  <dd className="font-semibold text-[#231327]">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div>
            <label
              htmlFor="modal-contact-name"
              className="block mb-1.5 text-sm font-semibold text-[#321537]"
            >
              الاسم <span className="font-normal text-[#6c5c71]">(اختياري)</span>
            </label>
            <input
              id="modal-contact-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="lua-input-field"
              placeholder="الاسم الكامل"
            />
          </div>

          <div>
            <label
              htmlFor="modal-contact-notes"
              className="block mb-1.5 text-sm font-semibold text-[#321537]"
            >
              تفاصيل إضافية{" "}
              <span className="font-normal text-[#6c5c71]">(اختياري)</span>
            </label>
            <textarea
              id="modal-contact-notes"
              rows={3}
              maxLength={600}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="lua-input-field min-h-[90px] resize-y"
              placeholder="أضف أي ملاحظات حول رحلتك أو متطلباتك..."
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lua-btn lua-btn--whatsapp flex-1 min-w-[200px]"
            >
              <WhatsAppIcon className="w-[19px] h-[19px]" />
              <span>متابعة عبر واتساب</span>
            </a>
            <a href={site.contact.phoneHref} className="lua-btn lua-btn--ghost">
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>اتصل بنا</span>
            </a>
            <a
              href={`mailto:${site.contact.email}`}
              className="lua-btn lua-btn--ghost"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>البريد</span>
            </a>
          </div>

          <p className="text-[12.5px] leading-[1.7] text-[#6c5c71]">
            يفتح الزر محادثة واتساب جاهزة مع فريق الحجوزات في لوا لترسلها بنفسك.
          </p>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
