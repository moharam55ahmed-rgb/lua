import type { Metadata } from "next";
import { LegalPageContent } from "@/components/sections/LegalPageContent";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description:
    "سياسة الخصوصية وحماية البيانات الشخصية لدى شركة لوا لتأجير السيارات وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية.",
};

export default function PrivacyPage() {
  return <LegalPageContent kind="privacy" />;
}
