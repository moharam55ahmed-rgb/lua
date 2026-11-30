import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { BookingFlow } from "@/components/sections/BookingFlow";

export const metadata: Metadata = {
  title: "حجز سيارة",
  description:
    "احجز سيارتك الفاخرة أو العائلية من لوا لتأجير السيارات — متاح التقسيط عبر تابي وتمارا والدفع الإلكتروني عبر تاب وميسر.",
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="الحجز المباشر"
        eyebrowEn="Direct Reservation"
        title="احجز سيارتك في خطوات بسيطة."
        titleEn="Book your car in simple steps."
        description="اختر المدينة والتواريخ والسيارة المناسبة لرحلتك — مع خيارات التقسيط عبر تابي وتمارا والدفع عبر تاب وميسر."
        descriptionEn="Choose your city, dates, and vehicle—with interest-free installments via Tabby & Tamara and secure online payment via Tap & Moyasar."
        breadcrumbs={[{ label: "احجز الآن", labelEn: "Book Now" }]}
        backgroundImage="/images/site/service-delivery.webp"
      />
      <Suspense
        fallback={
          <div className="lua-container py-16 text-center text-[#6c5c71]">
            جاري تحميل نموذج الحجز...
          </div>
        }
      >
        <BookingFlow />
      </Suspense>
    </>
  );
}
