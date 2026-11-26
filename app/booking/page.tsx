import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { BookingFlow } from "@/components/sections/BookingFlow";

export const metadata: Metadata = {
  title: "حجز سيارة",
  description:
    "احجز سيارتك الفاخرة أو العائلية من لوا لتأجير السيارات بخطوات سهلة وواضحة في الرياض، جدة، الدمام، المدينة المنورة، العلا، ومكة المكرمة.",
};

export default function BookingPage() {
  return (
    <>
      <PageHero
        eyebrow="الحجز المباشر"
        title="احجز سيارتك في خطوات بسيطة."
        description="اختر المدينة والتواريخ والسيارة المناسبة لرحلتك، واحصل على ملخص فوري وواضح لتكلفة الحجز."
        breadcrumbs={[{ label: "احجز الآن" }]}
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
