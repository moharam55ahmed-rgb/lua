import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { BookingFlow } from "@/components/sections/BookingFlow";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("booking", "/booking");
}

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="الحجز المباشر"
        eyebrowEn="Direct Reservation"
        title="احجز سيارتك في خطوات بسيطة."
        titleEn="Book your car in simple steps."
        description="اختر المدينة والتواريخ والسيارة المناسبة لرحلتك — مع خيارات التقسيط عبر تمارا وتابي والدفع الإلكتروني بمدى وApple Pay وفيزا وماستركارد."
        descriptionEn="Choose your city, dates, and vehicle—with interest-free installments via Tamara & Tabby and secure online payment via Mada, Apple Pay, Visa & Mastercard."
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
