import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PaymentCallbackClient } from "@/components/sections/PaymentCallbackClient";

export const metadata: Metadata = {
  title: "التحقق من الدفع",
  description: "التحقق التلقائي من حالة الدفع وتأكيد الحجز في لوا لتأجير السيارات.",
  robots: { index: false, follow: false },
};

export default function PaymentCallbackPage() {
  return (
    <>
      <PageHero
        eyebrow="بوابة الدفع الآمن"
        eyebrowEn="Secure Payment Gateway"
        title="التحقق التلقائي من الدفع."
        titleEn="Automatic Payment Verification."
        description="نتحقق مباشرة مع بوابة الدفع لتأكيد حجزك وإرسال الفاتورة وإشعار الواتساب 90200 فورياً."
        descriptionEn="Verifying your payment directly with the gateway to auto-confirm your reservation."
        breadcrumbs={[
          { label: "الحجز", labelEn: "Booking", href: "/booking" },
          { label: "التحقق من الدفع", labelEn: "Payment Verification" },
        ]}
        backgroundImage="/images/site/corporate.webp"
      />
      <Suspense fallback={null}>
        <PaymentCallbackClient />
      </Suspense>
    </>
  );
}
