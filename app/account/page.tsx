import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { AccountContent } from "@/components/sections/AccountContent";

export const metadata: Metadata = {
  title: "حسابي وطلباتي",
  description:
    "إدارة حسابك في لوا لتأجير السيارات، متابعة حالة حجوزاتك السابقة والحالية، واستكمال أو إلغاء الطلبات.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <>
      <PageHero
        eyebrow="بوابة العميل"
        eyebrowEn="Customer Portal"
        title="حسابي ومتابعة الحجوزات."
        titleEn="My Account & Booking Tracking."
        description="أنشئ حسابك وتابع حالة طلبات الحجز خطوة بخطوة، وحدّث بيانات هويتك ورخصة القيادة لحجز أسرع."
        descriptionEn="Track your reservations in real time, resume incomplete bookings, or update your driver profile."
        breadcrumbs={[{ label: "حسابي", labelEn: "My Account" }]}
        backgroundImage="/images/site/corporate.webp"
      />
      <AccountContent />
    </>
  );
}
