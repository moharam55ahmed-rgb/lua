import type { Metadata } from "next";
import { LegalPageContent } from "@/components/sections/LegalPageContent";

export const metadata: Metadata = {
  title: "الشروط والأحكام",
  description:
    "الشروط والأحكام المنظمة لخدمات تأجير السيارات والحجوزات عبر موقع شركة لوا لتأجير السيارات في المملكة العربية السعودية.",
};

export default function TermsPage() {
  return <LegalPageContent kind="terms" />;
}
