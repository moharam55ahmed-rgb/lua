"use client";

import { CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";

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
          "rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.09)] p-3.5 space-y-2.5",
          className
        )}
      >
        <p className="text-xs font-bold text-[#321537] flex items-center gap-1.5">
          <CreditCard className="w-3.5 h-3.5 text-[#823690]" aria-hidden="true" />
          <span>
            {isEn ? "Payment & Installment Options" : "خيارات الدفع والتقسيط المتاحة"}
          </span>
        </p>

        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#3bffc0]/25 text-[#0b4f3a] border border-[#12b886]/30">
            {isEn ? "Tabby — 4 Payments" : "تابي (Tabby) — تقسيط"}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#ffede2] text-[#7c2d12] border border-[#fb923c]/35">
            {isEn ? "Tamara — Split in 4" : "تمارا (Tamara) — تقسيط"}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#e6f6ff] text-[#0c4a6e] border border-[#0284c7]/25">
            {isEn ? "Tap Payments" : "تاب (Tap)"}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#ede9fe] text-[#3b0764] border border-[#7c3aed]/25">
            {isEn ? "Moyasar" : "ميسر (Moyasar)"}
          </span>
        </div>

        <p className="text-[11px] text-[#6c5c71] leading-relaxed">
          {isEn
            ? "Mada, Visa, Mastercard & Apple Pay supported via Tap & Moyasar."
            : "متاح الدفع بمدى، فيزا، ماستركارد وApple Pay عبر تاب وميسر، والتقسيط بدون فوائد عبر تابي وتمارا."}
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
            {isEn ? "Flexible Payment & Installment Methods" : "خيارات الدفع والتقسيط"}
          </h2>
          <p className="text-xs text-[#6c5c71]">
            {isEn
              ? "Pay online securely or split your rental into interest-free installments."
              : "اختر الطريقة الأنسب لك عند تأكيد الحجز — تقسيط بدون فوائد أو دفع إلكتروني فوري."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Installments: Tabby & Tamara */}
        <div className="p-4 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)] space-y-2.5">
          <p className="text-xs font-bold text-[#823690] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn
                ? "Buy Now, Pay Later (0% Interest)"
                : "التقسيط بدون فوائد (4 دفعات)"}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-[#3bffc0]/30 text-[#064e3b] border border-[#10b981]/35">
              tabby | تابي
            </span>
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ffede2] text-[#7c2d12] border border-[#fb923c]/40">
              tamara | تمارا
            </span>
          </div>
          <p className="text-xs text-[#6c5c71] leading-relaxed">
            {isEn
              ? "Split your booking into 4 interest-free monthly payments via Tabby or Tamara."
              : "قسّط قيمة إيجار سيارتك على 4 دفعات شهرية ميسّرة بدون فوائد عبر تابي وتمارا."}
          </p>
        </div>

        {/* Online Gateways: Tap & Moyasar */}
        <div className="p-4 rounded-[12px] bg-[#f7f6f8] border border-[rgba(50,21,55,0.08)] space-y-2.5">
          <p className="text-xs font-bold text-[#823690] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEn ? "Instant Secure Online Payment" : "الدفع الإلكتروني الآمن"}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-[#e6f6ff] text-[#0c4a6e] border border-[#0284c7]/30">
              Tap | تاب
            </span>
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ede9fe] text-[#3b0764] border border-[#7c3aed]/30">
              Moyasar | ميسر
            </span>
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
