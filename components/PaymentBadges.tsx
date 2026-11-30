"use client";

import { CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import {
  MoyasarLogo,
  TabbyLogo,
  TamaraLogo,
  TapLogo,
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
              ? "Payment & Installment Gateways"
              : "بوابات الدفع والتقسيط المعتمدة"}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <TabbyLogo className="h-7 w-auto shadow-xs rounded-[7px]" />
          <TamaraLogo className="h-7 w-auto shadow-xs rounded-[7px]" />
          <TapLogo className="h-7 w-auto shadow-xs rounded-[7px]" />
          <MoyasarLogo className="h-7 w-auto shadow-xs rounded-[7px]" />
        </div>

        <p className="text-[11px] text-[#6c5c71] leading-relaxed">
          {isEn
            ? "0% installments via Tabby & Tamara. Mada, Visa, Mastercard & Apple Pay via Tap & Moyasar."
            : "تقسيط بدون فوائد عبر تابي وتمارا • ودفع إلكتروني بمدى وفيزا وماستركارد وApple Pay عبر تاب وميسر."}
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
            <TabbyLogo className="h-8 w-auto shadow-xs rounded-[8px]" />
            <TamaraLogo className="h-8 w-auto shadow-xs rounded-[8px]" />
          </div>
          <p className="text-xs text-[#6c5c71] leading-relaxed">
            {isEn
              ? "Split your booking into 4 interest-free monthly payments via Tabby or Tamara."
              : "قسّط قيمة إيجار سيارتك على 4 دفعات شهرية ميسّرة بدون فوائد عبر تابي وتمارا."}
          </p>
        </div>

        <div className="p-4 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)] space-y-3">
          <p className="text-xs font-bold text-[#823690] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn ? "Instant Secure Online Payment" : "الدفع الإلكتروني الآمن"}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <TapLogo className="h-8 w-auto shadow-xs rounded-[8px]" />
            <MoyasarLogo className="h-8 w-auto shadow-xs rounded-[8px]" />
          </div>
          <p className="text-xs text-[#6c5c71] leading-relaxed">
            {isEn
              ? "Pay securely via Tap Payments or Moyasar using Mada, Visa, Mastercard, or Apple Pay."
              : "متاح الدفع الإلكتروني السريع والآمن عبر تاب وميسر باستخدام مدى، فيزا، ماستركارد، وApple Pay."}
          </p>
        </div>
      </div>
    </div>
  );
}
