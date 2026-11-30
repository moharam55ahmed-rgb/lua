"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Car, Home } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { isEn } = useLanguage();
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  return (
    <section className="min-h-[78vh] flex items-center bg-[#321537] text-white pt-[var(--lua-header-h)]">
      <div className="lua-container py-20 text-center">
        <p className="text-7xl sm:text-8xl font-bold text-[#f9cc10] leading-none mb-4">
          404
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold mb-3">
          {isEn ? "Page Not Found" : "الصفحة المطلوبة غير موجودة"}
        </h1>
        <p className="text-white/75 max-w-md mx-auto mb-8 leading-relaxed">
          {isEn
            ? "The page you are looking for may have been moved or is no longer available. Return home or browse our luxury fleet."
            : "يبدو أن الرابط الذي حاولت الوصول إليه قد تم نقله أو لم يعد متاحًا. يمكنك العودة إلى الرئيسية أو تصفح أسطولنا مباشرة."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="lua-btn lua-btn--primary">
            <Home className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{isEn ? "Back to Home" : "العودة للرئيسية"}</span>
          </Link>
          <Link href="/fleet" className="lua-btn lua-btn--ghost-light">
            <Car className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{isEn ? "Browse Fleet" : "تصفح الأسطول"}</span>
          </Link>
          <Link href="/booking" className="lua-btn lua-btn--ghost-light">
            <span>{isEn ? "Book Now" : "احجز الآن"}</span>
            <Arrow className="w-[18px] h-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
