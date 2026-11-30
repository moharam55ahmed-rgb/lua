import type { Metadata } from "next";
import { ServicesContent } from "@/components/sections/ServicesContent";

export const metadata: Metadata = {
  title: "خدماتنا",
  description:
    "اكتشف خدمات لوا لتأجير السيارات: خدمة المطار، سيارة مع سائق، التأجير القصير والطويل الأجل، وتوصيل السيارة إلى موقعك في السعودية.",
};

export default function ServicesPage() {
  return <ServicesContent />;
}
