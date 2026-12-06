"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import { submitInquiry } from "@/lib/api";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { useLanguage } from "@/components/LanguageProvider";
import { useSiteData } from "@/components/SiteDataProvider";

const INQUIRY_TYPES = [
  { value: "general", label: "استفسار عام", labelEn: "General Inquiry" },
  {
    value: "booking",
    label: "استفسار عن حجز وتوفر سيارة",
    labelEn: "Booking & Availability",
  },
  {
    value: "service",
    label: "طلب خدمة (مطار / سائق / توصيل)",
    labelEn: "Service Request (Airport / Chauffeur / Delivery)",
  },
  {
    value: "corporate",
    label: "حلول الشركات والجهات الحكومية",
    labelEn: "Corporate & Government Solutions",
  },
  {
    value: "support",
    label: "دعم العملاء والمقترحات",
    labelEn: "Customer Support & Feedback",
  },
];

export function ContactForm() {
  const { isEn } = useLanguage();
  const { site, cities } = useSiteData();
  const Arrow = isEn ? ArrowRight : ArrowLeft;
  const params = useSearchParams();
  const initialType =
    INQUIRY_TYPES.find((t) => t.value === params.get("type"))?.value ??
    "general";
  const initialTopic = params.get("topic") || "";

  const [type, setType] = useState(initialType);
  const [city, setCity] = useState(cities[0]?.name ?? "الرياض");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    initialTopic ? `أرغب في الاستفسار عن: ${initialTopic}` : ""
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2)
      next.name = isEn ? "Please enter your name." : "يرجى إدخال اسمك.";
    if (!/^(\+?966|0)?5\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
      next.phone = isEn
        ? "Please enter a valid mobile number (e.g. 05XXXXXXXX)."
        : "يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = isEn
        ? "Please enter a valid email address."
        : "يرجى إدخال بريد إلكتروني صحيح.";
    }
    if (message.trim().length < 8) {
      next.message = isEn
        ? "Please write your message (at least 8 characters)."
        : "يرجى كتابة تفاصيل استفسارك (8 أحرف على الأقل).";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await submitInquiry({
        type,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        subject: initialTopic || `${typeObj.label} — ${city}`,
        message: `[${city}] ${message.trim()}`,
      });
    } catch {
      // Allow WhatsApp continuation even if Laravel API is offline
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  const typeObj = INQUIRY_TYPES.find((t) => t.value === type) ?? INQUIRY_TYPES[0];
  const typeLabel = isEn ? typeObj.labelEn : typeObj.label;

  const waUrl = buildWhatsAppUrl(
    [
      isEn ? "Hello LUA Car Rental Team," : "مرحبًا فريق لوا لتأجير السيارات،",
      `• ${isEn ? "Topic" : "نوع التواصل"}: ${typeLabel}`,
      `• ${isEn ? "City" : "المدينة"}: ${city}`,
      name ? `• ${isEn ? "Name" : "الاسم"}: ${name}` : "",
      phone ? `• ${isEn ? "Mobile" : "الجوال"}: ${phone}` : "",
      message ? `• ${isEn ? "Message" : "الرسالة"}: ${message}` : "",
    ],
    site.contact.whatsapp
  );

  if (submitted) {
    return (
      <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#321537] mb-2">
          {isEn ? "Message Received Successfully" : "تم استلام رسالتك بنجاح"}
        </h2>
        <p className="text-sm text-[#6c5c71] max-w-md mx-auto mb-6">
          {isEn
            ? "Thank you for contacting LUA Car Rental. Our team will get back to you shortly, or you can continue directly on WhatsApp."
            : "شكرًا لتواصلك مع لوا لتأجير السيارات. سيعود إليك فريقنا في أقرب وقت ممكن، كما يمكنك المتابعة مباشرة عبر الواتساب."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lua-btn lua-btn--whatsapp"
          >
            <WhatsAppIcon className="w-[18px] h-[18px]" />
            <span>{isEn ? "Continue on WhatsApp" : "متابعة عبر واتساب"}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
            }}
            className="lua-btn lua-btn--ghost"
          >
            {isEn ? "Send Another Message" : "إرسال رسالة أخرى"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 sm:p-8 space-y-4"
    >
      <div>
        <h2 className="text-2xl font-bold text-[#321537]">
          {isEn ? "Send Your Message" : "أرسل رسالتك"}
        </h2>
        <p className="text-sm text-[#6c5c71] mt-1">
          {isEn
            ? "Fill out the form below and our specialist will contact you promptly."
            : "املأ النموذج التالي وسيتواصل معك المختص في أسرع وقت."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="ct-type"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "Inquiry Type" : "نوع الطلب"}
          </label>
          <div className="relative">
            <select
              id="ct-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              {INQUIRY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {isEn ? t.labelEn : t.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-[18px] h-[18px] text-[#6c5c71] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ct-city"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "City" : "المدينة"}
          </label>
          <div className="relative">
            <select
              id="ct-city"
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

        <div>
          <label
            htmlFor="ct-name"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "Full Name *" : "الاسم الكامل *"}
          </label>
          <input
            id="ct-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            placeholder={isEn ? "Your name" : "الاسم"}
            className={cn("lua-input-field", errors.name && "is-invalid")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[#b42318]">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="ct-phone"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "Mobile Number *" : "رقم الجوال *"}
          </label>
          <input
            id="ct-phone"
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((p) => ({ ...p, phone: "" }));
            }}
            placeholder="05XXXXXXXX"
            className={cn(
              "lua-input-field",
              !isEn && "text-end",
              errors.phone && "is-invalid"
            )}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-[#b42318]">{errors.phone}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="ct-email"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "Email Address" : "البريد الإلكتروني"}{" "}
            <span className="font-normal text-[#6c5c71]">
              ({isEn ? "Optional" : "اختياري"})
            </span>
          </label>
          <input
            id="ct-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: "" }));
            }}
            placeholder="name@example.com"
            className={cn(
              "lua-input-field",
              !isEn && "text-end",
              errors.email && "is-invalid"
            )}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#b42318]">{errors.email}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="ct-message"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            {isEn ? "Message Details *" : "تفاصيل الاستفسار *"}
          </label>
          <textarea
            id="ct-message"
            rows={4}
            required
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setErrors((p) => ({ ...p, message: "" }));
            }}
            placeholder={
              isEn
                ? "Write your inquiry or requirements here..."
                : "اكتب تفاصيل طلبك أو استفسارك هنا..."
            }
            className={cn(
              "lua-input-field min-h-[120px] resize-y",
              errors.message && "is-invalid"
            )}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-[#b42318]">{errors.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="lua-btn lua-btn--primary disabled:opacity-60"
        >
          <span>
            {submitting
              ? isEn
                ? "Sending..."
                : "جاري الإرسال..."
              : isEn
              ? "Send Message"
              : "إرسال الرسالة"}
          </span>
          <Arrow
            className="w-[18px] h-[18px] lua-btn__arrow"
            aria-hidden="true"
          />
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lua-btn lua-btn--whatsapp"
        >
          <WhatsAppIcon className="w-[18px] h-[18px]" />
          <span>{isEn ? "Chat on WhatsApp" : "تواصل مباشر عبر واتساب"}</span>
        </a>
      </div>
    </form>
  );
}
