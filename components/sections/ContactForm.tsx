"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, ChevronDown } from "lucide-react";
import { CITIES } from "@/data/site";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/BrandIcons";

const INQUIRY_TYPES = [
  { value: "general", label: "استفسار عام" },
  { value: "booking", label: "استفسار عن حجز وتوفر سيارة" },
  { value: "service", label: "طلب خدمة (مطار / سائق / توصيل)" },
  { value: "corporate", label: "حلول الشركات والجهات الحكومية" },
  { value: "support", label: "دعم العملاء والمقترحات" },
];

export function ContactForm() {
  const params = useSearchParams();
  const initialType =
    INQUIRY_TYPES.find((t) => t.value === params.get("type"))?.value ??
    "general";
  const initialTopic = params.get("topic") || "";

  const [type, setType] = useState(initialType);
  const [city, setCity] = useState(CITIES[0].name);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    initialTopic ? `أرغب في الاستفسار عن: ${initialTopic}` : ""
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "يرجى إدخال اسمك.";
    if (!/^(\+?966|0)?5\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
      next.phone = "يرجى إدخال رقم جوال صحيح (مثال: 05XXXXXXXX).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "يرجى إدخال بريد إلكتروني صحيح.";
    }
    if (message.trim().length < 8) {
      next.message = "يرجى كتابة تفاصيل استفسارك (8 أحرف على الأقل).";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitted(true);
  };

  const typeLabel =
    INQUIRY_TYPES.find((t) => t.value === type)?.label ?? "استفسار عام";

  const waUrl = buildWhatsAppUrl([
    "مرحبًا فريق لوا لتأجير السيارات،",
    `• نوع التواصل: ${typeLabel}`,
    `• المدينة: ${city}`,
    name ? `• الاسم: ${name}` : "",
    phone ? `• الجوال: ${phone}` : "",
    message ? `• الرسالة: ${message}` : "",
  ]);

  if (submitted) {
    return (
      <div className="rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#321537] mb-2">
          تم استلام رسالتك بنجاح
        </h2>
        <p className="text-sm text-[#6c5c71] max-w-md mx-auto mb-6">
          شكرًا لتواصلك مع لوا لتأجير السيارات. سيعود إليك فريقنا في أقرب وقت
          ممكن، كما يمكنك المتابعة مباشرة عبر الواتساب.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lua-btn lua-btn--whatsapp"
          >
            <WhatsAppIcon className="w-[18px] h-[18px]" />
            <span>متابعة عبر واتساب</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
            }}
            className="lua-btn lua-btn--ghost"
          >
            إرسال رسالة أخرى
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
        <h2 className="text-2xl font-bold text-[#321537]">أرسل رسالتك</h2>
        <p className="text-sm text-[#6c5c71] mt-1">
          املأ النموذج التالي وسيتواصل معك المختص في أسرع وقت.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="ct-type"
            className="block text-sm font-semibold text-[#321537] mb-1.5"
          >
            نوع الطلب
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
                  {t.label}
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
            المدينة
          </label>
          <div className="relative">
            <select
              id="ct-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="lua-input-field pe-10 appearance-none cursor-pointer"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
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
            الاسم الكامل *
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
            placeholder="الاسم"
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
            رقم الجوال *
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
              "lua-input-field text-end",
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
            البريد الإلكتروني{" "}
            <span className="font-normal text-[#6c5c71]">(اختياري)</span>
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
              "lua-input-field text-end",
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
            تفاصيل الاستفسار *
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
            placeholder="اكتب تفاصيل طلبك أو استفسارك هنا..."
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
        <button type="submit" className="lua-btn lua-btn--primary">
          <span>إرسال الرسالة</span>
          <ArrowLeft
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
          <span>تواصل مباشر عبر واتساب</span>
        </a>
      </div>
    </form>
  );
}
