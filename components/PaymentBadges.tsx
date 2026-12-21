"use client";

import { CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import {
  ApplePayLogo,
  MadaLogo,
  MastercardLogo,
  TabbyLogo,
  TamaraLogo,
  VisaLogo,
} from "@/components/PaymentLogos";

interface PaymentBadgesProps {
  compact?: boolean;
  className?: string;
}

export function PaymentBadges({ compact = false, className }: PaymentBadgesProps) {
  const { isEn } = useLanguage();

  if (compact) {
    return (
      <div
        className={cn(
          "rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)] p-3.5 space-y-3",
          className
        )}
      >
        <p className="text-xs font-bold text-[#321537] flex items-center gap-1.5">
          <CreditCard className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
          <span>
            {isEn
              ? "Payment & Installment Methods"
              : "بوابات الدفع والتقسيط المعتمدة"}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <TamaraLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
          <TabbyLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
          <MadaLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
          <ApplePayLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
          <VisaLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
          <MastercardLogo className="h-7 w-auto shadow-xs rounded-[6px]" />
        </div>

        <p className="text-[11px] text-[#6c5c71] leading-relaxed">
          {isEn
            ? "0% installments via Tamara & Tabby. Secure payment via Mada, Apple Pay, Visa & Mastercard."
            : "تقسيط بدون فوائد عبر تمارا وتابي • ودفع إلكتروني آمن بمدى وApple Pay وفيزا وماستركارد."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-[16px] bg-white border border-[rgba(50,21,55,0.1)] p-6 max-sm:p-5",
        className
      )}
    >
      <div className="flex items-center gap-3 mb-5">
        <span className="w-8 h-8 rounded-full bg-[#321537] text-[#f9cc10] text-sm font-bold grid place-items-center shrink-0">
          <CreditCard className="w-4 h-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-[#321537]">
            {isEn
              ? "Flexible Payment & Installment Methods"
              : "خيارات الدفع والتقسيط المعتمدة"}
          </h2>
          <p className="text-xs text-[#6c5c71]">
            {isEn
              ? "Pay online securely or split your rental into 4 interest-free payments."
              : "اختر الطريقة الأنسب لك عند تأكيد الحجز — تقسيط بدون فوائد أو دفع إلكتروني فوري."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="p-4 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)] space-y-3">
          <p className="text-xs font-bold text-[#823690] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? "Buy Now, Pay Later (0% Interest)"
                : "التقسيط بدون فوائد (4 دفعات)"}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <TamaraLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
            <TabbyLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
          </div>
          <p className="text-xs text-[#6c5c71] leading-relaxed">
            {isEn
              ? "Split your booking into 4 interest-free monthly payments via Tamara or Tabby."
              : "قسّط قيمة إيجار سيارتك على 4 دفعات شهرية ميسّرة بدون فوائد عبر تمارا وتابي."}
          </p>
        </div>

        <div className="p-4 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)] space-y-3">
          <p className="text-xs font-bold text-[#823690] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn ? "Instant Secure Online Payment" : "الدفع الإلكتروني الآمن"}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <MadaLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
            <ApplePayLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
            <VisaLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
            <MastercardLogo className="h-8 w-auto shadow-xs rounded-[7px]" />
          </div>
          <p className="text-xs text-[#6c5c71] leading-relaxed">
            {isEn
              ? "Pay securely online using Mada, Apple Pay, Visa, or Mastercard."
              : "متاح الدفع الإلكتروني السريع والآمن باستخدام مدى، Apple Pay، فيزا، وماستركارد."}
          </p>
        </div>
      </div>
    </div>
  );
}
