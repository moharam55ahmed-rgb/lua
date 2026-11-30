import type { Metadata } from "next";
import { FaqPageContent } from "@/components/sections/FaqPageContent";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة",
  description:
    "إجابات واضحة على أكثر الأسئلة شيوعًا حول الحجز، الدفع والتقسيط عبر تابي وتمارا وتاب وميسر، مبلغ الضمان، وخدمة المطار في لوا.",
};

export default function FaqPage() {
  return <FaqPageContent />;
}
