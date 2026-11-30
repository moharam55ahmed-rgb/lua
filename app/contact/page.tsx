import type { Metadata } from "next";
import { ContactContent } from "@/components/sections/ContactContent";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description:
    "تواصل مع فريق لوا لتأجير السيارات عبر الواتساب أو الهاتف أو حساباتنا الرسمية في المملكة العربية السعودية.",
};

export default function ContactPage() {
  return <ContactContent />;
}
